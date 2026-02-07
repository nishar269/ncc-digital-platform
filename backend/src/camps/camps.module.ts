import { Module } from '@nestjs/common';
import { CampsController } from './camps.controller';
import { CampsService } from './camps.service';
import { PrismaModule } from '../prisma';

@Module({
    imports: [PrismaModule],
    controllers: [CampsController],
    providers: [CampsService],
    exports: [CampsService],
})
export class CampsModule { }
