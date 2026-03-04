import { Injectable, Inject } from '@nestjs/common';
import { IUserRepository } from '../auth/domain/interfaces/user-repository.interface';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UserService {
    constructor(
        @Inject(IUserRepository) private readonly userRepository: IUserRepository,
    ) { }

    async getProfile(userId: string) {
        const user = await this.userRepository.findById(userId);
        if (!user) return null;
        const { passwordHash, ...result } = user;
        return result;
    }

    async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
        return this.userRepository.update(userId, updateProfileDto);
    }

    async getDashboardData(userId: string) {
        return {
            message: 'Welcome to your dashboard',
            stats: {
                lastLogin: new Date(),
                activeSessions: 1,
            },
        };
    }
}
