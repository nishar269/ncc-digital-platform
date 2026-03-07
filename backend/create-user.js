// Simple script to create an ANO account using pg adapter (matching production config)
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const pg = require('pg');
const bcrypt = require('bcrypt');

async function main() {
    const connectionString = process.env.DATABASE_URL;
    console.log('Connecting to:', connectionString ? connectionString.substring(0, 50) + '...' : 'No DATABASE_URL');

    const pool = new pg.Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    const prisma = new PrismaClient({ adapter });

    const password = 'Ano@12345';
    const passwordHash = await bcrypt.hash(password, 10);

    try {
        await prisma.$connect();
        console.log('Connected to database!');

        // Check if user exists
        const existing = await prisma.user.findFirst({
            where: {
                OR: [
                    { regimentalNumber: 'AP2024ANO001' },
                    { email: 'ano@nccdigital.com' }
                ]
            }
        });

        if (existing) {
            console.log('');
            console.log('ANO user already exists!');
            console.log('');
            console.log('=== Login Credentials ===');
            console.log('Regimental Number:', existing.regimentalNumber);
            console.log('Password: Ano@12345');
            console.log('========================');
            return;
        }

        // Create the ANO user
        const user = await prisma.user.create({
            data: {
                regimentalNumber: 'AP2024ANO001',
                email: 'ano@nccdigital.com',
                phone: '9876543210',
                passwordHash: passwordHash,
                firstName: 'NCC',
                lastName: 'Officer',
                role: 'ANO',
                isVerified: true,
                isActive: true,
            }
        });

        console.log('');
        console.log('✅ ANO account created successfully!');
        console.log('');
        console.log('=== Login Credentials ===');
        console.log('Regimental Number: AP2024ANO001');
        console.log('Password: Ano@12345');
        console.log('========================');
    } catch (error) {
        console.error('Error:', error.message);
        console.error('Stack:', error.stack);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

main();
