import { Module } from '@nestjs/common';
import { HandbookController } from './handbook.controller';
import { HandbookService } from './handbook.service';
import { PrismaModule } from '../prisma';

@Module({
    imports: [PrismaModule],
    controllers: [HandbookController],
    providers: [HandbookService],
    exports: [HandbookService],
})
export class HandbookModule { }
