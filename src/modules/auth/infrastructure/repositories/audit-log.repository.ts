import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../database/prisma.service';
import { IAuditLogRepository } from '../../domain/interfaces/audit-log-repository.interface';

@Injectable()
export class AuditLogRepository implements IAuditLogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: any): Promise<void> {
    await this.prisma.auditLog.create({ data });
  }
}
