import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './application/auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './application/strategies/jwt.strategy';
import { JwtRefreshStrategy } from './application/strategies/jwt-refresh.strategy';
import { UserRepository } from './infrastructure/repositories/user.repository';
import { IUserRepository } from './domain/interfaces/user-repository.interface';
import { ITokenRepository } from './domain/interfaces/token-repository.interface';
import { TokenRepository } from './infrastructure/repositories/token.repository';
import { IAuditLogRepository } from './domain/interfaces/audit-log-repository.interface';
import { AuditLogRepository } from './infrastructure/repositories/audit-log.repository';

@Module({
    imports: [
        PassportModule,
        JwtModule.register({}),
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        JwtStrategy,
        JwtRefreshStrategy,
        {
            provide: IUserRepository,
            useClass: UserRepository,
        },
        {
            provide: ITokenRepository,
            useClass: TokenRepository,
        },
        {
            provide: IAuditLogRepository,
            useClass: AuditLogRepository,
        },
    ],
    exports: [AuthService, IUserRepository],
})
export class AuthModule { }
