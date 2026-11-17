export type IdentityAccountStatus = {
    verified: boolean;
    verifiedAt: Date | null;
};

export interface IdentityRepository {
    findStatus(userId: string): Promise<IdentityAccountStatus | null>;
    findUserIdByVerifiedCpf(cpf: string): Promise<string | null>;
    markVerified(userId: string, cpf: string, verifiedAt: Date): Promise<boolean>;
}
