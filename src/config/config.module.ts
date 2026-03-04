import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            validationSchema: Joi.object({
                NODE_ENV: Joi.string()
                    .valid('development', 'production', 'test', 'provision')
                    .default('development'),
                PORT: Joi.number().default(3000),
                DATABASE_URL: Joi.string().required(),
                JWT_SECRET: Joi.string().required(),
                JWT_EXPIRES_IN: Joi.string().default('15m'),
                JWT_REFRESH_SECRET: Joi.string().required(),
                JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
                BCRYPT_SALT_ROUNDS: Joi.number().default(12),
                CORS_ORIGIN: Joi.string().default('http://localhost:3000'),
                RATE_LIMIT_TTL: Joi.number().default(60),
                RATE_LIMIT_MAX: Joi.number().default(100),
            }),
        }),
    ],
})
export class AppConfigModule { }
