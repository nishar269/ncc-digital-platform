#!/usr/bin/env node
/**
 * NCC Platform - Quick Start Script
 * 
 * Starts both backend and frontend development servers.
 * 
 * Usage: node scripts/start-dev.js
 */

const { spawn } = require('child_process');
const path = require('path');

const rootDir = path.join(__dirname, '..');

console.log('\n🚀 NCC Platform - Development Server\n');
console.log('='.repeat(50));

// Start Backend
console.log('\n📦 Starting Backend (NestJS)...');
const backend = spawn('npm', ['run', 'start:dev'], {
    cwd: path.join(rootDir, 'backend'),
    shell: true,
    stdio: 'inherit',
});

// Small delay before starting frontend
setTimeout(() => {
    console.log('\n🎨 Starting Frontend (Vite)...');
    const frontend = spawn('npm', ['run', 'dev'], {
        cwd: path.join(rootDir, 'frontend'),
        shell: true,
        stdio: 'inherit',
    });

    frontend.on('error', (err) => {
        console.error('Frontend error:', err);
    });
}, 2000);

backend.on('error', (err) => {
    console.error('Backend error:', err);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down...');
    process.exit(0);
});

console.log('\n📍 Backend will run on: http://localhost:3000/api');
console.log('📍 Frontend will run on: http://localhost:5173');
console.log('\nPress Ctrl+C to stop both servers.\n');
