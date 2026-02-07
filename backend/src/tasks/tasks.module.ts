import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksService } from './tasks.service';
import { CampsModule } from '../camps';
import { PrismaModule } from '../prisma';

@Module({
    imports: [
        ScheduleModule.forRoot(),
        PrismaModule,
        CampsModule,
    ],
    providers: [TasksService],
    exports: [TasksService],
})
export class TasksModule { }
