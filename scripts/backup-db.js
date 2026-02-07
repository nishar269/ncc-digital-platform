#!/usr/bin/env node
/**
 * NCC Platform - Database Backup Script
 * 
 * Creates a timestamped backup of the PostgreSQL database.
 * 
 * Usage: node scripts/backup-db.js
 * 
 * Environment variables required:
 *   - DATABASE_URL or individual POSTGRES_* variables
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Parse database URL
function parseDatabaseUrl(url) {
    const regex = /postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/([^?]+)/;
    const match = url.match(regex);

    if (!match) {
        throw new Error('Invalid DATABASE_URL format');
    }

    return {
        user: match[1],
        password: match[2],
        host: match[3],
        port: match[4],
        database: match[5],
    };
}

function getTimestamp() {
    const now = new Date();
    return now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
}

async function main() {
    console.log('\n💾 NCC Platform Database Backup\n');
    console.log('='.repeat(50));

    // Load environment
    require('dotenv').config({ path: './backend/.env' });

    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        console.error('❌ DATABASE_URL not set in environment');
        process.exit(1);
    }

    try {
        const db = parseDatabaseUrl(databaseUrl);
        const timestamp = getTimestamp();
        const backupDir = './backups';
        const backupFile = path.join(backupDir, `ncc_backup_${timestamp}.sql`);

        // Create backup directory if it doesn't exist
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
            console.log(`📁 Created backup directory: ${backupDir}`);
        }

        console.log(`📦 Backing up database: ${db.database}`);
        console.log(`📍 Host: ${db.host}:${db.port}`);
        console.log(`📄 Output: ${backupFile}`);
        console.log('');

        // Set password environment variable for pg_dump
        process.env.PGPASSWORD = db.password;

        // Run pg_dump
        const command = `pg_dump -h ${db.host} -p ${db.port} -U ${db.user} -d ${db.database} -F p -f "${backupFile}"`;

        console.log('⏳ Creating backup...');
        execSync(command, { stdio: 'inherit' });

        // Get file size
        const stats = fs.statSync(backupFile);
        const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);

        console.log('');
        console.log('='.repeat(50));
        console.log(`✅ Backup completed successfully!`);
        console.log(`📄 File: ${backupFile}`);
        console.log(`📊 Size: ${sizeMB} MB`);
        console.log('');

        // Clean up old backups (keep last 7)
        const files = fs.readdirSync(backupDir)
            .filter(f => f.startsWith('ncc_backup_') && f.endsWith('.sql'))
            .sort()
            .reverse();

        if (files.length > 7) {
            console.log('🧹 Cleaning old backups (keeping last 7)...');
            files.slice(7).forEach(file => {
                fs.unlinkSync(path.join(backupDir, file));
                console.log(`   Deleted: ${file}`);
            });
        }

    } catch (error) {
        console.error('❌ Backup failed:', error.message);
        console.log('\nTroubleshooting:');
        console.log('  1. Ensure pg_dump is installed and in PATH');
        console.log('  2. Check database credentials in .env');
        console.log('  3. Verify database is accessible');
        process.exit(1);
    }
}

main();
