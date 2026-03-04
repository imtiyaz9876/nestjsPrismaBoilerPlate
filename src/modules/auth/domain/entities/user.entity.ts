import { Role } from '@prisma/client';

export class UserEntity {
    id!: string;
    email!: string;
    passwordHash!: string;
    name!: string;
    role!: Role;
    isActive!: boolean;
    createdAt!: Date;
    updatedAt!: Date;

    constructor(partial: Partial<UserEntity>) {
        Object.assign(this, partial);
    }
}
