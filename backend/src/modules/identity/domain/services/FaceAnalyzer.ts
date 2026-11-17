import type { FaceAnalysis } from "../entities/Identity.js";

export interface FaceAnalyzer {
    analyze(image: Buffer): Promise<FaceAnalysis>;
    similarity(a: number[], b: number[]): Promise<number>;
}
