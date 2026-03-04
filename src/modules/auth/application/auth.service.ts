import {
    Injectable,
    UnauthorizedException,
    ConflictException,
    Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuditAction } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { IUserRepository } from '../domain/interfaces/user-repository.interface';
import { ITokenRepository } from '../domain/interfaces/token-repository.interface';
import { IAuditLogRepository } from '../domain/interfaces/audit-log-repository.interface';

@Injectable()
export class AuthService {
    constructor(
        @Inject(IUserRepository) private readonly userRepository: IUserRepository,
        @Inject(ITokenRepository) private readonly tokenRepository: ITokenRepository,
        @Inject(IAuditLogRepository) private readonly auditRepository: IAuditLogRepository,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) { }

    async register(registerDto: RegisterDto) {
        const existingUser = await this.userRepository.findByEmail(registerDto.email);
        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        const saltRounds = this.configService.get<number>('BCRYPT_SALT_ROUNDS', 12);
        const passwordHash = await bcrypt.hash(registerDto.password, saltRounds);

        const user = await this.userRepository.create({
            email: registerDto.email,
            passwordHash,
            name: registerDto.name,
        });

        await this.auditRepository.create({
            userId: user.id,
            action: AuditAction.REGISTER,
        });

        return { id: user.id, email: user.email, name: user.name };
    }

    async login(loginDto: LoginDto, ipAddress?: string, userAgent?: string) {
        const user = await this.userRepository.findByEmail(loginDto.email);
        if (!user || !user.isActive) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
        if (!isPasswordValid) {
            await this.auditRepository.create({
                action: AuditAction.LOGIN_FAILED,
                metadata: { email: loginDto.email },
                ipAddress,
                userAgent,
            });
            throw new UnauthorizedException('Invalid credentials');
        }

        const tokens = await this.generateTokens(user.id, user.email, user.role);
        console.log(token)

        await this.auditRepository.create({
            userId: user.id,
            action: AuditAction.LOGIN_SUCCESS,
            ipAddress,
            userAgent,
        });

        return tokens;
    }

    async refreshTokens(refreshToken: string, ipAddress?: string, userAgent?: string) {
        const tokenHash = this.hashToken(refreshToken);
        const storedToken = await this.tokenRepository.findByTokenHash(tokenHash);

        if (!storedToken || storedToken.isRevoked || new Date() > storedToken.expiresAt) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        const user = await this.userRepository.findById(storedToken.userId);
        if (!user || !user.isActive) {
            throw new UnauthorizedException('User not found or inactive');
        }

        // Revoke old token (token rotation)
        await this.tokenRepository.revoke(tokenHash);

        const tokens = await this.generateTokens(user.id, user.email, user.role);

        await this.auditRepository.create({
            userId: user.id,
            action: AuditAction.TOKEN_REFRESH,
            ipAddress,
            userAgent,
        });

        return tokens;
    }

    async logout(refreshToken: string) {
        const tokenHash = this.hashToken(refreshToken);
        await this.tokenRepository.revoke(tokenHash);
    }

    private async generateTokens(userId: string, email: string, role: string) {
        const payload = { sub: userId, email, role };

        const accessToken = await this.jwtService.signAsync(payload, {
            secret: this.configService.get<string>('JWT_SECRET')!,
            expiresIn: this.configService.get<string>('JWT_EXPIRES_IN')! as any,
        });

        const refreshTokenExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d');
        const refreshToken = await this.jwtService.signAsync(payload, {
            secret: this.configService.get<string>('JWT_REFRESH_SECRET')!,
            expiresIn: refreshTokenExpiresIn as any,
        });

        const tokenHash = this.hashToken(refreshToken);
        const expiresAt = new Date();

        // Simple duration parser for d, h, m
        if (refreshTokenExpiresIn.endsWith('d')) {
            expiresAt.setDate(expiresAt.getDate() + parseInt(refreshTokenExpiresIn));
        } else if (refreshTokenExpiresIn.endsWith('h')) {
            expiresAt.setHours(expiresAt.getHours() + parseInt(refreshTokenExpiresIn));
        } else {
            expiresAt.setMinutes(expiresAt.getMinutes() + 15); // Default
        }

        await this.tokenRepository.create(userId, tokenHash, expiresAt);

        return { accessToken, refreshToken };
    }

    private hashToken(token: string): string {
        return crypto.createHash('sha256').update(token).digest('hex');
    }
}
