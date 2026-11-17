import type { FaceAnalysis } from "../../domain/entities/Identity.js";

export type FaceWorkerRequestBody =
    | { type: "warmup" }
    | { type: "analyze"; image: Uint8Array }
    | { type: "similarity"; a: number[]; b: number[] };

export type FaceWorkerRequest = FaceWorkerRequestBody & { id: number };

export type FaceWorkerResult = FaceAnalysis | number | null;

export type FaceWorkerResponse =
    | { id: number; ok: true; result: FaceWorkerResult }
    | { id: number; ok: false; error: string };
