import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { MetadataController } from './metadata.controller';
import { AdminService } from './admin.service';
import { PrismaModule } from '../prisma';

@Module({
    imports: [PrismaModule],
    controllers: [AdminController, MetadataController],
    providers: [AdminService],
    exports: [AdminService],
})
export class AdminModule { }
