import { Controller, Get, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('viewer')
@Roles(Role.VIEWER, Role.USER, Role.ADMIN, Role.MANAGER)
export class ViewerController {
    @Get('content')
    async getContent() {
        return { content: 'Limited viewer content' };
    }

    @Get('analytics')
    async getAnalytics() {
        return { stats: {} };
    }

    @Get('public-data')
    async getPublicData() {
        return { data: 'Publicly available information' };
    }
}
