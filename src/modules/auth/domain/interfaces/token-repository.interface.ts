export interface ITokenRepository {
    create(userId: string, tokenHash: string, expiresAt: Date): Promise<void>;
    findByTokenHash(tokenHash: string): Promise<any | null>;
    revoke(tokenHash: string): Promise<void>;
    revokeAllForUser(userId: string): Promise<void>;
}

export const ITokenRepository = Symbol('ITokenRepository');
