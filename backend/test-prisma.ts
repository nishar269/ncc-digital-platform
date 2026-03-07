import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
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
        fs.writeFileSync('error.txt', 'Success: ' + user.id);
    } catch (e) {
        fs.writeFileSync('error.txt', String(e) + '\n\n' + JSON.stringify(e));
    } finally {
        await prisma.$disconnect();
    }
}
main();
