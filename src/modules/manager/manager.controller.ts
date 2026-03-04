import {
    Controller,
    Get,
    Post,
    Patch,
    Param,
    Body,
    UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('manager')
@Roles(Role.MANAGER, Role.ADMIN)
export class ManagerController {
    @Get('reports')
    async getReports() {
        return { reports: [], count: 0 };
    }

    @Post('reports')
    async createReport(@Body() data: any) {
        return { success: true, message: 'Report created' };
    }

    @Patch('reports/:id')
    async updateReport(@Param('id') id: string, @Body() data: any) {
        return { success: true, message: `Report ${id} updated` };
    }
}
