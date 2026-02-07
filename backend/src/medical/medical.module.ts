import { Module } from '@nestjs/common';
import { MedicalController } from './medical.controller';
import { MedicalService } from './medical.service';
import { PrismaModule } from '../prisma';

@Module({
    imports: [PrismaModule],
    controllers: [MedicalController],
    providers: [MedicalService],
    exports: [MedicalService],
})
export class MedicalModule { }
