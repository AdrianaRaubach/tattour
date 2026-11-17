import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { join, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parentPort } from "node:worker_threads";
import jpeg from "jpeg-js";
import type { FaceAnalysis } from "../../domain/entities/Identity.js";
import type { FaceWorkerRequest, FaceWorkerResponse, FaceWorkerResult } from "./faceWorkerProtocol.js";

type HumanFace = {
    box: number[];
    rotation?: { angle?: { yaw?: number } };
    emotion?: { emotion: string; score: number }[];
    real?: number;
    live?: number;
    embedding?: number[];
};

type HumanInstance = {
    load: () => Promise<void>;
    init: () => Promise<void>;
    detect: (input: unknown) => Promise<{ face: HumanFace[] }>;
    match: { similarity: (a: number[], b: number[]) => number };
    tf: {
        tensor3d: (data: Uint8Array, shape: [number, number, number], dtype: string) => unknown;
        dispose: (tensor: unknown) => void;
    };
};

const require = createRequire(import.meta.url);
const backendRoot = fileURLToPath(new URL("../../../../../", import.meta.url));
const humanDir = join(backendRoot, "node_modules", "@vladmandic", "human");
const wasmDir = join(backendRoot, "node_modules", "@tensorflow", "tfjs-backend-wasm", "dist") + sep;

const nativeFetch = globalThis.fetch;
globalThis.fetch = async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!url.startsWith("file:")) return nativeFetch(input, init);

    const data = await readFile(fileURLToPath(url));
    const contentType = url.endsWith(".json") ? "application/json" : "application/octet-stream";
    return new Response(data, { status: 200, headers: { "content-type": contentType } });
};

const { Human } = require(join(humanDir, "dist", "human.node-wasm.js")) as {
    Human: new (config: Record<string, unknown>) => HumanInstance;
};

const human = new Human({
    backend: "wasm",
    wasmPath: wasmDir,
    modelBasePath: pathToFileURL(join(humanDir, "models")).href + "/",
    debug: false,
    async: false,
    cacheSensitivity: 0,
    filter: { enabled: false },
    face: {
        enabled: true,
        detector: { rotation: false, maxDetected: 3, minConfidence: 0.3 },
        mesh: { enabled: true },
        iris: { enabled: true },
        description: { enabled: true },
        emotion: { enabled: true },
        antispoof: { enabled: true },
        liveness: { enabled: true },
    },
    body: { enabled: false },
    hand: { enabled: false },
    object: { enabled: false },
    gesture: { enabled: false },
});

let ready: Promise<void> | null = null;

function prepare(): Promise<void> {
    ready ??= (async () => {
        await human.load();
        await human.init();
        const blank = human.tf.tensor3d(new Uint8Array(64 * 64 * 3), [64, 64, 3], "int32");
        try {
            await human.detect(blank);
        } finally {
            human.tf.dispose(blank);
        }
    })();
    return ready;
}

async function analyze(image: Uint8Array): Promise<FaceAnalysis> {
    const raw = jpeg.decode(image, { useTArray: true, formatAsRGBA: false, maxMemoryUsageInMB: 256 });
    const tensor = human.tf.tensor3d(raw.data, [raw.height, raw.width, 3], "int32");

    try {
        const { face: faces } = await human.detect(tensor);
        const main = [...faces].sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3])[0];

        return {
            faceCount: faces.length,
            boxSize: main ? Math.min(main.box[2], main.box[3]) : 0,
            yawDegrees: ((main?.rotation?.angle?.yaw ?? 0) * 180) / Math.PI,
            smileScore: main?.emotion?.find((item) => item.emotion === "happy")?.score ?? 0,
            antispoofScore: main?.real ?? null,
            livenessScore: main?.live ?? null,
            embedding: main?.embedding ? Array.from(main.embedding) : [],
        };
    } finally {
        human.tf.dispose(tensor);
    }
}

async function handle(request: FaceWorkerRequest): Promise<FaceWorkerResult> {
    await prepare();

    switch (request.type) {
        case "warmup":
            return null;
        case "analyze":
            return analyze(request.image);
        case "similarity":
            return human.match.similarity(request.a, request.b);
    }
}

parentPort?.on("message", (request: FaceWorkerRequest) => {
    handle(request)
        .then((result): FaceWorkerResponse => ({ id: request.id, ok: true, result }))
        .catch((error): FaceWorkerResponse => ({ id: request.id, ok: false, error: String(error?.message ?? error) }))
        .then((response) => parentPort?.postMessage(response));
});
