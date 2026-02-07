import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CampsService } from '../camps';
import { PrismaService } from '../prisma';

@Injectable()
export class TasksService {
    private readonly logger = new Logger(TasksService.name);

    constructor(
        private campsService: CampsService,
        private prisma: PrismaService,
    ) { }

    /**
     * Update camp statuses every hour
     * - UPCOMING -> ONGOING when start date arrives
     * - ONGOING -> COMPLETED when end date passes
     */
    @Cron(CronExpression.EVERY_HOUR)
    async handleCampStatusUpdate() {
        this.logger.log('Running scheduled camp status update...');
        try {
            await this.campsService.updateCampStatuses();
            this.logger.log('Camp status update completed successfully');
        } catch (error) {
            this.logger.error('Failed to update camp statuses:', error);
        }
    }

    /**
     * Daily cleanup and maintenance tasks at midnight
     */
    @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
    async handleDailyMaintenance() {
        this.logger.log('Running daily maintenance tasks...');
        try {
            // Clean up old notifications (older than 90 days)
            const ninetyDaysAgo = new Date();
            ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

            const deletedNotifications = await this.prisma.notification.deleteMany({
                where: {
                    createdAt: { lt: ninetyDaysAgo },
                    isRead: true,
                },
            });

            this.logger.log(`Cleaned up ${deletedNotifications.count} old notifications`);

            // Log audit for maintenance
            await this.prisma.auditLog.create({
                data: {
                    userId: null, // System-generated, no user
                    action: 'DAILY_MAINTENANCE',
                    entityType: 'SYSTEM',
                    entityId: 'maintenance',
                    newData: {
                        deletedNotifications: deletedNotifications.count,
                        timestamp: new Date().toISOString(),
                    },
                },
            });

            this.logger.log('Daily maintenance completed successfully');
        } catch (error) {
            this.logger.error('Failed to run daily maintenance:', error);
        }
    }

    /**
     * Send camp registration reminders
     * Runs every day at 9 AM
     */
    @Cron('0 9 * * *')
    async handleCampRegistrationReminders() {
        this.logger.log('Checking for camp registration reminders...');
        try {
            const now = new Date();
            const threeDaysFromNow = new Date();
            threeDaysFromNow.setDate(now.getDate() + 3);

            // Find camps with registration ending in 3 days
            const camps = await this.prisma.camp.findMany({
                where: {
                    status: 'UPCOMING',
                    registrationEnd: {
                        gte: now,
                        lte: threeDaysFromNow,
                    },
                },
            });

            for (const camp of camps) {
                // Get users who haven't applied yet
                const appliedUserIds = await this.prisma.campApplication.findMany({
                    where: { campId: camp.id },
                    select: { userId: true },
                });

                const appliedIds = appliedUserIds.map(a => a.userId);

                // Create reminder notifications for eligible users
                const eligibleUsers = await this.prisma.user.findMany({
                    where: {
                        id: { notIn: appliedIds },
                        isActive: true,
                        role: { in: ['JUNIOR_CADET', 'SENIOR_CADET'] },
                    },
                    select: { id: true },
                });

                const notifications = eligibleUsers.map(user => ({
                    userId: user.id,
                    title: 'Camp Registration Ending Soon',
                    message: `Registration for "${camp.name}" ends in 3 days. Apply now!`,
                    type: 'CAMP',
                    priority: 'HIGH' as const,
                }));

                if (notifications.length > 0) {
                    await this.prisma.notification.createMany({
                        data: notifications,
                    });
                    this.logger.log(`Sent ${notifications.length} reminders for camp: ${camp.name}`);
                }
            }

            this.logger.log('Camp registration reminders completed');
        } catch (error) {
            this.logger.error('Failed to send camp registration reminders:', error);
        }
    }

    /**
     * Attendance percentage calculation update
     * Runs every Sunday at 11 PM
     */
    @Cron('0 23 * * 0')
    async handleWeeklyAttendanceUpdate() {
        this.logger.log('Running weekly attendance percentage update...');
        try {
            // Get all active users with attendance
            const users = await this.prisma.user.findMany({
                where: { isActive: true },
                select: { id: true },
            });

            for (const user of users) {
                // Calculate attendance percentage using the correct model name
                const attendanceRecords = await this.prisma.attendance.findMany({
                    where: { userId: user.id },
                });

                if (attendanceRecords.length === 0) continue;

                const presentCount = attendanceRecords.filter(
                    a => a.status === 'PRESENT' || a.status === 'LATE'
                ).length;

                const percentage = Math.round((presentCount / attendanceRecords.length) * 100);

                // Update or create attendance summary (if such a model exists)
                // For now, just log the calculation
                this.logger.debug(`User ${user.id}: ${percentage}% attendance`);
            }

            this.logger.log('Weekly attendance update completed');
        } catch (error) {
            this.logger.error('Failed to run weekly attendance update:', error);
        }
    }
}
