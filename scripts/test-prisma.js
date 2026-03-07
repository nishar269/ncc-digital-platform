const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const user = await prisma.user.create({
            data: {
                clerkId: 'test_clerk_id_' + Date.now(),
                email: 'test' + Date.now() + '@example.com',
                phone: null,
                firstName: 'Test',
                lastName: 'User',
                role: 'JUNIOR_CADET',
                isVerified: true,
                isActive: true,
                lastLoginAt: new Date(),
            },
            include: {
                unit: true,
                college: true,
                cadetProfile: true,
            },
        });
        console.log('Success:', user.id);
    } catch (e) {
        console.error('Error creating user:', e);
    } finally {
        await prisma.$disconnect();
    }
}
main();
