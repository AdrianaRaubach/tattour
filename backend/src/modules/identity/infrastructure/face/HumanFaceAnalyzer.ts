import { createHash } from "node:crypto";
import { Worker } from "node:worker_threads";
import type { FaceAnalysis } from "../../domain/entities/Identity.js";
import { FaceAnalysisUnavailableError } from "../../domain/errors/IdentityErrors.js";
import type { FaceAnalyzer } from "../../domain/services/FaceAnalyzer.js";
import type { FaceWorkerRequest, FaceWorkerRequestBody, FaceWorkerResponse, FaceWorkerResult } from "./faceWorkerProtocol.js";

const REQUEST_TIMEOUT_MS = 30000;
const CACHE_TTL_MS = 2 * 60 * 1000;
const CACHE_MAX_ENTRIES = 50;

type Pending = {
    resolve: (result: FaceWorkerResult) => void;
    reject: (error: Error) => void;
    timer: NodeJS.Timeout;
};

type CachedAnalysis = { analysis: FaceAnalysis; expiresAt: number };

export class HumanFaceAnalyzer implements FaceAnalyzer {
    private worker: Worker | null = null;
    private nextId = 1;
    private readonly pending = new Map<number, Pending>();
    private readonly cache = new Map<string, CachedAnalysis>();

    async warmUp(): Promise<void> {
        await this.request({ type: "warmup" });
    }

    async analyze(image: Buffer): Promise<FaceAnalysis> {
        const key = createHash("sha256").update(image).digest("hex");
        const cached = this.cache.get(key);
        if (cached && cached.expiresAt > Date.now()) {
            return cached.analysis;
        }

        const analysis = (await this.request({ type: "analyze", image: new Uint8Array(image) })) as FaceAnalysis;
        this.remember(key, analysis);
        return analysis;
    }

    async similarity(a: number[], b: number[]): Promise<number> {
        return (await this.request({ type: "similarity", a, b })) as number;
    }

    private remember(key: string, analysis: FaceAnalysis): void {
        if (this.cache.size >= CACHE_MAX_ENTRIES) {
            const oldest = this.cache.keys().next().value;
            if (oldest !== undefined) this.cache.delete(oldest);
        }
        this.cache.set(key, { analysis, expiresAt: Date.now() + CACHE_TTL_MS });
    }

    private request(body: FaceWorkerRequestBody): Promise<FaceWorkerResult> {
        const worker = this.getWorker();
        const id = this.nextId++;

        return new Promise<FaceWorkerResult>((resolve, reject) => {
            const timer = setTimeout(() => {
                this.pending.delete(id);
                reject(new FaceAnalysisUnavailableError());
            }, REQUEST_TIMEOUT_MS);

            this.pending.set(id, { resolve, reject, timer });
            worker.postMessage({ ...body, id } as FaceWorkerRequest);
        });
    }

    private getWorker(): Worker {
        if (this.worker) return this.worker;

        const entry = import.meta.url.endsWith(".ts") ? "./faceWorker.dev.mjs" : "./faceWorker.js";
        const worker = new Worker(new URL(entry, import.meta.url));

        worker.on("message", (response: FaceWorkerResponse) => {
            const pending = this.pending.get(response.id);
            if (!pending) return;

            clearTimeout(pending.timer);
            this.pending.delete(response.id);

            if (response.ok) {
                pending.resolve(response.result);
                return;
            }
            console.error(response.error);
            pending.reject(new FaceAnalysisUnavailableError());
        });

        const dispose = (error: Error) => {
            if (this.worker === worker) this.worker = null;
            for (const [id, pending] of this.pending) {
                clearTimeout(pending.timer);
                pending.reject(error);
                this.pending.delete(id);
            }
        };

        worker.on("error", (error) => {
            console.error(error);
            dispose(new FaceAnalysisUnavailableError());
        });
        worker.on("exit", () => dispose(new FaceAnalysisUnavailableError()));

        this.worker = worker;
        return worker;
    }
}
