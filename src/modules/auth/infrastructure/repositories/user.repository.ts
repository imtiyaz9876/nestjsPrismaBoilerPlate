import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../database/prisma.service';
import { UserEntity } from '../../domain/entities/user.entity';
import { IUserRepository } from '../../domain/interfaces/user-repository.interface';

@Injectable()
export class UserRepository implements IUserRepository {
    constructor(private readonly prisma: PrismaService) { }

    async findById(id: string): Promise<UserEntity | null> {
        const user = await this.prisma.user.findUnique({ where: { id } });
        return user ? new UserEntity(user) : null;
    }

    async findByEmail(email: string): Promise<UserEntity | null> {
        const user = await this.prisma.user.findUnique({ where: { email } });
        return user ? new UserEntity(user) : null;
    }

    async create(data: any): Promise<UserEntity> {
        const user = await this.prisma.user.create({ data });
        return new UserEntity(user);
    }

    async update(id: string, data: any): Promise<UserEntity> {
        const user = await this.prisma.user.update({ where: { id }, data });
        return new UserEntity(user);
    }

    async delete(id: string): Promise<void> {
        await this.prisma.user.delete({ where: { id } });
    }

    async findAll(): Promise<UserEntity[]> {
        const users = await this.prisma.user.findMany();
        return users.map((u) => new UserEntity(u));
    }
}
