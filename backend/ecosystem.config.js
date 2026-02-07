/**
 * PM2 Ecosystem Configuration for NCC Backend
 * 
 * Usage:
 *   Development: pm2 start ecosystem.config.js --env development
 *   Production:  pm2 start ecosystem.config.js --env production
 *   Staging:     pm2 start ecosystem.config.js --env staging
 * 
 * Commands:
 *   pm2 start ecosystem.config.js   - Start the application
 *   pm2 reload ecosystem.config.js  - Zero-downtime reload
 *   pm2 stop ncc-backend            - Stop the application
 *   pm2 delete ncc-backend          - Remove from PM2
 *   pm2 logs ncc-backend            - View logs
 *   pm2 monit                       - Monitor resources
 */

module.exports = {
    apps: [
        {
            name: 'ncc-backend',
            script: 'dist/main.js',

            // Cluster mode for load balancing
            instances: 'max', // Use all CPU cores
            exec_mode: 'cluster',

            // Auto-restart settings
            autorestart: true,
            watch: false,
            max_restarts: 10,
            min_uptime: '10s',
            restart_delay: 4000,

            // Memory management
            max_memory_restart: '1G',

            // Logging
            log_file: './logs/combined.log',
            out_file: './logs/out.log',
            error_file: './logs/error.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            merge_logs: true,

            // Environment-specific settings
            env: {
                NODE_ENV: 'development',
                PORT: 3001,
            },

            env_staging: {
                NODE_ENV: 'staging',
                PORT: 3001,
            },

            env_production: {
                NODE_ENV: 'production',
                PORT: 3001,
            },

            // Graceful shutdown
            kill_timeout: 5000,
            wait_ready: true,
            listen_timeout: 10000,

            // Health check
            health_check: {
                enabled: true,
                endpoint: '/api/health',
                timeout: 5000,
            },
        },
    ],

    // Deployment configuration (for PM2 deploy)
    deploy: {
        production: {
            user: 'deploy',
            host: ['production-server.example.com'],
            ref: 'origin/main',
            repo: 'git@github.com:your-org/nccprojectmain.git',
            path: '/var/www/ncc-backend',
            'pre-deploy-local': '',
            'post-deploy': 'npm ci && npm run build && npx prisma migrate deploy && pm2 reload ecosystem.config.js --env production',
            'pre-setup': '',
            env: {
                NODE_ENV: 'production',
            },
        },

        staging: {
            user: 'deploy',
            host: ['staging-server.example.com'],
            ref: 'origin/develop',
            repo: 'git@github.com:your-org/nccprojectmain.git',
            path: '/var/www/ncc-backend-staging',
            'post-deploy': 'npm ci && npm run build && npx prisma migrate deploy && pm2 reload ecosystem.config.js --env staging',
            env: {
                NODE_ENV: 'staging',
            },
        },
    },
};
