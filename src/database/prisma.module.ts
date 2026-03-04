import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * Global PrismaModule — makes PrismaService available application-wide
 * without needing to import it in every feature module.
 */
@Global()
@Module({
    providers: [PrismaService],
    exports: [PrismaService],
})
export class PrismaModule { }
