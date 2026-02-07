// Script to create an ANO (Associate NCC Officer) account
import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createANO() {
    const anoData = {
        regimentalNumber: 'ANO/2024/001',
        email: 'ano@nccdigital.com',
        phone: '9876543210',
        password: 'Ano@12345',  // You can change this
        firstName: 'NCC',
        lastName: 'Officer',
        role: UserRole.ANO,
    };

    console.log('Creating ANO account...');
    console.log('Regimental Number:', anoData.regimentalNumber);
    console.log('Email:', anoData.email);
    console.log('Password:', anoData.password);
    console.log('');

    try {
        // Check if user already exists
        const existing = await prisma.user.findUnique({
            where: { regimentalNumber: anoData.regimentalNumber }
        });

        if (existing) {
            console.log('❌ User with this regimental number already exists!');
            console.log('Existing user:', existing.firstName, existing.lastName, '- Role:', existing.role);
            return;
        }

        // Hash password
        const passwordHash = await bcrypt.hash(anoData.password, 10);

        // Create ANO user
        const user = await prisma.user.create({
            data: {
                regimentalNumber: anoData.regimentalNumber,
                email: anoData.email,
                phone: anoData.phone,
                passwordHash: passwordHash,
                firstName: anoData.firstName,
                lastName: anoData.lastName,
                role: anoData.role,
                isVerified: true,
                isActive: true,
            }
        });

        console.log('');
        console.log('✅ ANO account created successfully!');
        console.log('');
        console.log('=== Login Credentials ===');
        console.log('Regimental Number:', anoData.regimentalNumber);
        console.log('Password:', anoData.password);
        console.log('Role:', user.role);
        console.log('========================');

    } catch (error: any) {
        console.error('❌ Error creating ANO:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

createANO();
