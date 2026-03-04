import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../database/prisma.service';
import { ITokenRepository } from '../../domain/interfaces/token-repository.interface';

@Injectable()
export class TokenRepository implements ITokenRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
        await this.prisma.refreshToken.create({
            data: { userId, tokenHash, expiresAt },
        });
    }

    async findByTokenHash(tokenHash: string): Promise<any | null> {
        return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
    }

    async revoke(tokenHash: string): Promise<void> {
        await this.prisma.refreshToken.update({
            where: { tokenHash },
            data: { isRevoked: true },
        });
    }

    async revokeAllForUser(userId: string): Promise<void> {
        await this.prisma.refreshToken.updateMany({
            where: { userId },
            data: { isRevoked: true },
        });
    }
}
