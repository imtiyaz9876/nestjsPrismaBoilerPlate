import {
    Controller,
    Get,
    Patch,
    Body,
    UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { UserService } from './user.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) { }

    @Roles(Role.USER, Role.ADMIN, Role.MANAGER, Role.VIEWER)
    @Get('profile')
    getProfile(@CurrentUser('userId') userId: string) {
        return this.userService.getProfile(userId);
    }

    @Roles(Role.USER)
    @Patch('profile')
    updateProfile(
        @CurrentUser('userId') userId: string,
        @Body() updateProfileDto: UpdateProfileDto,
    ) {
        return this.userService.updateProfile(userId, updateProfileDto);
    }

    @Roles(Role.USER)
    @Get('dashboard')
    getDashboard(@CurrentUser('userId') userId: string) {
        return this.userService.getDashboardData(userId);
    }
}
