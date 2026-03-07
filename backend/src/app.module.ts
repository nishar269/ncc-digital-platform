import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma';
import { AuthModule } from './auth';
import { ProfileModule } from './profile';
import { DocumentsModule } from './documents';
import { AttendanceModule } from './attendance';
import { CampsModule } from './camps';
import { AnnouncementsModule } from './announcements';
import { CalendarModule } from './calendar';
import { NotificationsModule } from './notifications';
import { RequestsModule } from './requests';
import { AdminModule } from './admin';
import { TasksModule } from './tasks';
import { AchievementsModule } from './achievements';
import { DisciplinaryModule } from './disciplinary';
import { GalleryModule } from './gallery';
import { MedicalModule } from './medical';
import { ReportsModule } from './reports';
import { AIModule } from './ai';
import { AnalyticsModule } from './analytics';
import { HandbookModule } from './handbook/handbook.module';
import { MetricsMiddleware } from './common/middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    PrismaModule,
    AuthModule,
    ProfileModule,
    DocumentsModule,
    AttendanceModule,
    CampsModule,
    AnnouncementsModule,
    CalendarModule,
    NotificationsModule,
    RequestsModule,
    AdminModule,
    TasksModule,
    AchievementsModule,
    DisciplinaryModule,
    GalleryModule,
    MedicalModule,
    ReportsModule,
    AIModule,
    AnalyticsModule,
    HandbookModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(MetricsMiddleware).forRoutes('*');
  }
}




