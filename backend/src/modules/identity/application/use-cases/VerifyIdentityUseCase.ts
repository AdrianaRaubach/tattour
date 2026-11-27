import type {
    ChallengeAction,
    FaceAnalysis,
    IdentityAttemptStatus,
    IdentityChallenge,
    IdentityThresholds,
} from "../../domain/entities/Identity.js";
import {
    IdentityAlreadyVerifiedError,
    IdentityUserNotFoundError,
    IdentityVerificationFailedError,
    InvalidIdentityChallengeError,
    TooManyIdentityAttemptsError,
} from "../../domain/errors/IdentityErrors.js";
import type { IdentityAttemptRepository } from "../../domain/repositories/IdentityAttemptRepository.js";
import type { IdentityChallengeRepository } from "../../domain/repositories/IdentityChallengeRepository.js";
import type { IdentityRepository } from "../../domain/repositories/IdentityRepository.js";
import type { FaceAnalyzer } from "../../domain/services/FaceAnalyzer.js";
import type { GovernmentRegistry } from "../../domain/services/GovernmentRegistry.js";
import { parseVerifyIdentityInput } from "../identityInput.js";

const MIN_SMILE_INCREASE = 0.2;

type FailureStatus = Exclude<IdentityAttemptStatus, "APPROVED">;

export class VerifyIdentityUseCase {
    constructor(
        private readonly identityRepository: IdentityRepository,
        private readonly challengeRepository: IdentityChallengeRepository,
        private readonly attemptRepository: IdentityAttemptRepository,
        private readonly governmentRegistry: GovernmentRegistry,
        private readonly faceAnalyzer: FaceAnalyzer,
        private readonly thresholds: IdentityThresholds,
    ) {}

    async execute(request: { userId: string; data: unknown }): Promise<{ verified: true; verifiedAt: Date }> {
        const { userId } = request;
        const status = await this.identityRepository.findStatus(userId);
        if (!status) {
            throw new IdentityUserNotFoundError();
        }
        if (status.verified) {
            throw new IdentityAlreadyVerifiedError();
        }

        const input = parseVerifyIdentityInput(request.data);
        await this.assertAttemptsAvailable(userId);
        const challenge = await this.consumeChallenge(userId, input.challengeId);

        const fail = async (failure: FailureStatus, message: string, similarity: number | null = null): Promise<never> => {
            await this.attemptRepository.record({ userId, status: failure, similarity, action: challenge.action });
            throw new IdentityVerificationFailedError(failure, message);
        };

        const frontal = await this.faceAnalyzer.analyze(input.frontal);
        const action = await this.faceAnalyzer.analyze(input.action);

        const imageProblem = this.findImageProblem(frontal) ?? this.findImageProblem(action);
        if (imageProblem) {
            return fail("NO_FACE", imageProblem);
        }

        const livenessProblem = this.findLivenessProblem(challenge.action, frontal, action);
        if (livenessProblem) {
            return fail("LIVENESS_FAILED", livenessProblem);
        }

        const citizen = await this.governmentRegistry.checkCitizen({ cpf: input.cpf, birthDate: input.birthDate });
        if (!citizen.exists) {
            return fail("NO_RECORD", "Não encontramos esse CPF na base");
        }
        if (!citizen.regular) {
            return fail("CPF_NOT_REGULAR", "O CPF não está regular na base");
        }
        if (!citizen.birthDateMatches) {
            return fail("DATA_MISMATCH", "Os dados informados não conferem com a base");
        }

        const owner = await this.identityRepository.findUserIdByVerifiedCpf(input.cpf);
        if (owner && owner !== userId) {
            return fail("CPF_IN_USE", "Este CPF já foi verificado em outra conta");
        }

        const { similarity } = await this.governmentRegistry.compareFace({ cpf: input.cpf, image: input.frontal });
        if (similarity < this.thresholds.faceMatch) {
            return fail("FACE_MISMATCH", "O rosto não confere com o registro desse CPF", similarity);
        }

        const sameFace = await this.faceAnalyzer.similarity(frontal.embedding, action.embedding);
        if (sameFace < this.thresholds.sameFaceMatch) {
            return fail("LIVENESS_FAILED", "As duas fotos precisam ser da mesma pessoa", sameFace);
        }

        const verifiedAt = new Date();
        const saved = await this.identityRepository.markVerified(userId, input.cpf, verifiedAt);
        if (!saved) {
            return fail("CPF_IN_USE", "Este CPF já foi verificado em outra conta", similarity);
        }

        await this.attemptRepository.record({ userId, status: "APPROVED", similarity, action: challenge.action });

        return { verified: true, verifiedAt };
    }

    private async assertAttemptsAvailable(userId: string): Promise<void> {
        const windowStart = new Date(Date.now() - this.thresholds.attemptWindowHours * 3600 * 1000);
        const failed = await this.attemptRepository.countFailedSince(userId, windowStart);
        if (failed >= this.thresholds.maxFailedAttempts) {
            throw new TooManyIdentityAttemptsError();
        }
    }

    private async consumeChallenge(userId: string, challengeId: string): Promise<IdentityChallenge> {
        const challenge = await this.challengeRepository.findById(challengeId);
        if (!challenge || challenge.userId !== userId || challenge.usedAt || challenge.expiresAt.getTime() <= Date.now()) {
            throw new InvalidIdentityChallengeError();
        }

        const consumed = await this.challengeRepository.markUsed(challenge.id, new Date());
        if (!consumed) {
            throw new InvalidIdentityChallengeError();
        }

        return challenge;
    }

    private findImageProblem(analysis: FaceAnalysis): string | null {
        if (analysis.faceCount === 0) return "Não encontramos um rosto na foto";
        if (analysis.faceCount > 1) return "Só pode haver uma pessoa na foto";
        if (analysis.boxSize < this.thresholds.minFaceBox) return "Aproxime o rosto da câmera";
        return null;
    }

    private findLivenessProblem(action: ChallengeAction, frontal: FaceAnalysis, challenged: FaceAnalysis): string | null {
        if (Math.abs(frontal.yawDegrees) > this.thresholds.frontalMaxYaw) {
            return "Na primeira foto, olhe de frente para a câmera";
        }

        if (action === "TURN_HEAD" && Math.abs(challenged.yawDegrees) < this.thresholds.turnMinYaw) {
            return "Vire o rosto para o lado, como pedido";
        }

        if (action === "SMILE") {
            const smiled = challenged.smileScore >= this.thresholds.smileMin
                && challenged.smileScore - frontal.smileScore >= MIN_SMILE_INCREASE;
            if (!smiled) return "Sorria para a câmera, como pedido";
        }

        if (this.thresholds.antispoofMin > 0) {
            const scores = [frontal.antispoofScore, challenged.antispoofScore];
            if (scores.some((score) => score !== null && score < this.thresholds.antispoofMin)) {
                return "Não foi possível confirmar que é uma pessoa real. Use a câmera ao vivo, com boa luz";
            }
        }

        return null;
    }
}
