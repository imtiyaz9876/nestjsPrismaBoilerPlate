import { AuditAction } from '@prisma/client';

export interface IAuditLogRepository {
    create(data: {
        userId?: string;
        action: AuditAction;
        metadata?: any;
        ipAddress?: string;
        userAgent?: string;
    }): Promise<void>;
}

export const IAuditLogRepository = Symbol('IAuditLogRepository');
