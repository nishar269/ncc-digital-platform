const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const res = await prisma.user.updateMany({
            where: {
                regimentalNumber: {
                    contains: 'ANO'
                }
            },
            data: {
                role: 'ANO'
            }
        });
        console.log(`Updated ${res.count} users with ANO regimental numbers to the ANO role.`);
    } catch (err) {
        console.error(err);
    } finally {
        await prisma.$disconnect();
    }
}

main();
