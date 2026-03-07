import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    try {
        await prisma.user.updateMany({
            data: { role: 'SUPER_ADMIN' }
        });
        console.log('Successfully promoted all users to SUPER_ADMIN!');
    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}
main();
