#!/usr/bin/env node
/**
 * NCC Platform - Pre-deployment Health Check Script
 * 
 * Run this before deploying to verify system readiness.
 * 
 * Usage: node scripts/health-check.js
 */

const http = require('http');
const { execSync } = require('child_process');

const CHECKS = [];
let passed = 0;
let failed = 0;

function log(icon, message) {
    console.log(`${icon} ${message}`);
}

function addResult(name, success, details = '') {
    CHECKS.push({ name, success, details });
    if (success) {
        passed++;
        log('✅', `${name}`);
    } else {
        failed++;
        log('❌', `${name}: ${details}`);
    }
}

async function checkNodeVersion() {
    try {
        const version = process.version;
        const major = parseInt(version.slice(1).split('.')[0]);
        addResult('Node.js Version', major >= 18, `Found ${version}, need >= 18`);
    } catch (e) {
        addResult('Node.js Version', false, e.message);
    }
}

async function checkNpmVersion() {
    try {
        const version = execSync('npm --version', { encoding: 'utf8' }).trim();
        const major = parseInt(version.split('.')[0]);
        addResult('npm Version', major >= 9, `Found ${version}, need >= 9`);
    } catch (e) {
        addResult('npm Version', false, e.message);
    }
}

async function checkEnvironmentFiles() {
    const fs = require('fs');
    const backendEnv = fs.existsSync('./backend/.env');
    addResult('Backend .env exists', backendEnv, 'Create from .env.production.example');
}

async function checkDatabaseConnection() {
    try {
        execSync('cd backend && npx prisma db execute --stdin <<< "SELECT 1"', {
            encoding: 'utf8',
            stdio: ['pipe', 'pipe', 'pipe']
        });
        addResult('Database Connection', true);
    } catch (e) {
        addResult('Database Connection', false, 'Check DATABASE_URL in .env');
    }
}

async function checkBackendBuild() {
    const fs = require('fs');
    const distExists = fs.existsSync('./backend/dist/main.js') || fs.existsSync('./backend/dist/src/main.js');
    addResult('Backend Build', distExists, 'Run: cd backend && npm run build');
}

async function checkFrontendBuild() {
    const fs = require('fs');
    const distExists = fs.existsSync('./frontend/dist/index.html');
    addResult('Frontend Build', distExists, 'Run: cd frontend && npm run build');
}

async function checkPrismaGenerated() {
    const fs = require('fs');
    const clientExists = fs.existsSync('./backend/node_modules/.prisma/client');
    addResult('Prisma Client Generated', clientExists, 'Run: cd backend && npx prisma generate');
}

async function checkRequiredDependencies() {
    const fs = require('fs');

    const backendModules = fs.existsSync('./backend/node_modules');
    addResult('Backend Dependencies', backendModules, 'Run: cd backend && npm install');

    const frontendModules = fs.existsSync('./frontend/node_modules');
    addResult('Frontend Dependencies', frontendModules, 'Run: cd frontend && npm install');
}

async function checkSecurityConfig() {
    const fs = require('fs');

    // Check for strong JWT secret
    try {
        const envContent = fs.readFileSync('./backend/.env', 'utf8');
        const match = envContent.match(/JWT_SECRET=["']?([^"'\n\s]+)/);
        const jwtSecret = match ? match[1] : '';

        const isStrong = jwtSecret.length >= 32 &&
            !jwtSecret.includes('CHANGE') &&
            !jwtSecret.includes('your-');

        if (!isStrong) {
            console.log(`Debug - JWT Secret length: ${jwtSecret.length}, raw: ${jwtSecret}`);
        }

        addResult('JWT Secret Configured', isStrong, 'Set a strong random JWT_SECRET (32+ chars)');
    } catch (e) {
        addResult('JWT Secret Configured', false, `Cannot read .env file: ${e.message}`);
    }
}

async function checkDockerAvailable() {
    try {
        execSync('docker --version', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
        addResult('Docker Available', true);
    } catch (e) {
        // Since Docker is optional for dev, we don't want to fail the health check
        console.log('⚠️  Docker Available: Docker not installed (optional for dev)');
    }
}

async function runHealthCheck(url) {
    return new Promise((resolve) => {
        http.get(url, (res) => {
            resolve(res.statusCode === 200);
        }).on('error', () => {
            resolve(false);
        });
    });
}

async function main() {
    console.log('\n🏥 NCC Platform Pre-Deployment Health Check\n');
    console.log('='.repeat(50));

    await checkNodeVersion();
    await checkNpmVersion();
    await checkEnvironmentFiles();
    await checkRequiredDependencies();
    await checkPrismaGenerated();
    await checkSecurityConfig();
    await checkBackendBuild();
    await checkFrontendBuild();
    await checkDockerAvailable();

    console.log('='.repeat(50));
    console.log(`\n📊 Results: ${passed} passed, ${failed} failed\n`);

    if (failed === 0) {
        console.log('🎉 All checks passed! Ready for deployment.\n');
        process.exit(0);
    } else {
        console.log('⚠️  Some checks failed. Please fix before deploying.\n');
        process.exit(1);
    }
}

main().catch(console.error);
