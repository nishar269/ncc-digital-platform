/**
 * Clear All User Data Script
 * 
 * This script removes all user registrations and related data from the database.
 * It keeps reference data like Units and Colleges intact.
 * 
 * Usage: npx ts-node clear-all-data.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearAllData() {
    console.log('\n🗑️  NCC Platform - Clear All User Data\n');
    console.log('='.repeat(50));

    try {
        console.log('\n📊 Current data counts:');

        // Get current counts
        const userCount = await prisma.user.count();
        const attendanceCount = await prisma.attendance.count();
        const documentCount = await prisma.document.count();
        const cadetProfileCount = await prisma.cadetProfile.count();
        const notificationCount = await prisma.notification.count();
        const achievementCount = await prisma.achievement.count();
        const requestCount = await prisma.request.count();
        const campApplicationCount = await prisma.campApplication.count();
        const announcementCount = await prisma.announcement.count();
        const disciplinaryCount = await prisma.disciplinaryRecord.count();
        const auditLogCount = await prisma.auditLog.count();
        const otpCount = await prisma.otp.count();
        const campCount = await prisma.camp.count();
        const calendarEventCount = await prisma.calendarEvent.count();
        const galleryImageCount = await prisma.galleryImage.count();

        console.log(`   Users: ${userCount}`);
        console.log(`   Cadet Profiles: ${cadetProfileCount}`);
        console.log(`   Attendances: ${attendanceCount}`);
        console.log(`   Documents: ${documentCount}`);
        console.log(`   Notifications: ${notificationCount}`);
        console.log(`   Achievements: ${achievementCount}`);
        console.log(`   Requests: ${requestCount}`);
        console.log(`   Camp Applications: ${campApplicationCount}`);
        console.log(`   Camps: ${campCount}`);
        console.log(`   Announcements: ${announcementCount}`);
        console.log(`   Disciplinary Records: ${disciplinaryCount}`);
        console.log(`   Audit Logs: ${auditLogCount}`);
        console.log(`   OTPs: ${otpCount}`);
        console.log(`   Calendar Events: ${calendarEventCount}`);
        console.log(`   Gallery Images: ${galleryImageCount}`);

        console.log('\n🧹 Deleting all data...\n');

        // Delete in correct order (respecting foreign key constraints)
        // Child tables first, then parent tables

        console.log('   Deleting OTPs...');
        await prisma.otp.deleteMany({});

        console.log('   Deleting Audit Logs...');
        await prisma.auditLog.deleteMany({});

        console.log('   Deleting Notifications...');
        await prisma.notification.deleteMany({});

        console.log('   Deleting Achievements...');
        await prisma.achievement.deleteMany({});

        console.log('   Deleting Disciplinary Records...');
        await prisma.disciplinaryRecord.deleteMany({});

        console.log('   Deleting Requests...');
        await prisma.request.deleteMany({});

        console.log('   Deleting Documents...');
        await prisma.document.deleteMany({});

        console.log('   Deleting Attendances...');
        await prisma.attendance.deleteMany({});

        console.log('   Deleting Camp Applications...');
        await prisma.campApplication.deleteMany({});

        console.log('   Deleting Announcements...');
        await prisma.announcement.deleteMany({});

        console.log('   Deleting Cadet Profiles...');
        await prisma.cadetProfile.deleteMany({});

        console.log('   Deleting Camps...');
        await prisma.camp.deleteMany({});

        console.log('   Deleting Calendar Events...');
        await prisma.calendarEvent.deleteMany({});

        console.log('   Deleting Gallery Images...');
        await prisma.galleryImage.deleteMany({});

        console.log('   Deleting System Settings...');
        await prisma.systemSetting.deleteMany({});

        console.log('   Deleting Users...');
        await prisma.user.deleteMany({});

        console.log('\n✅ All user data has been cleared successfully!\n');
        console.log('='.repeat(50));
        console.log('\n📌 Note: Units and Colleges have been preserved.');
        console.log('   You can now start fresh with new registrations.\n');

    } catch (error: any) {
        console.error('\n❌ Error clearing data:', error.message);
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

clearAllData();
