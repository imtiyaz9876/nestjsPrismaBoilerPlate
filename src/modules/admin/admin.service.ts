import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { AuditAction, Role } from '@prisma/client';
import { IUserRepository } from '../auth/domain/interfaces/user-repository.interface';
import { IAuditLogRepository } from '../auth/domain/interfaces/audit-log-repository.interface';

@Injectable()
export class AdminService {
  constructor(
    @Inject(IUserRepository) private readonly userRepository: IUserRepository,
    @Inject(IAuditLogRepository)
    private readonly auditRepository: IAuditLogRepository,
  ) {}

  async getAllUsers() {
    return this.userRepository.findAll();
  }

  async updateUserRole(adminId: string, userId: string, role: Role) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const updatedUser = await this.userRepository.update(userId, { role });

    await this.auditRepository.create({
      userId: adminId,
      action: AuditAction.ROLE_CHANGED,
      metadata: { targetUserId: userId, oldRole: user.role, newRole: role },
    });

    return updatedUser;
  }

  async deleteUser(adminId: string, userId: string) {
    await this.userRepository.delete(userId);

    await this.auditRepository.create({
      userId: adminId,
      action: AuditAction.USER_DELETED,
      metadata: { deletedUserId: userId },
    });
  }
}
