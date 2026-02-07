# 🚀 NCC Digital Management System - Deployment Guide

## Prerequisites

### System Requirements
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **PostgreSQL**: v14.x or higher (or any Prisma-supported database)
- **Redis** (optional): For session/cache management in production

### Hardware Recommendations
| Environment | CPU | RAM | Storage |
|-------------|-----|-----|---------|
| Development | 2 cores | 4GB | 20GB |
| Staging | 2 cores | 4GB | 50GB |
| Production | 4+ cores | 8GB+ | 100GB+ |

---

## Environment Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd nccprojectmain
```

### 2. Backend Environment Variables

Create `backend/.env`:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/ncc_database?schema=public"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters"
JWT_REFRESH_SECRET="your-refresh-token-secret-minimum-32-characters"
JWT_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# Server
PORT=3001
NODE_ENV=production

# Email (for OTP verification)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM="NCC Platform <noreply@nccplatform.com>"

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR="./uploads"

# CORS
CORS_ORIGIN="https://your-frontend-domain.com"

# Rate Limiting
RATE_LIMIT_TTL=60
RATE_LIMIT_LIMIT=100
```

### 3. Frontend Environment Variables

Create `frontend/.env.production`:

```env
VITE_API_BASE_URL=https://api.your-domain.com/api
VITE_APP_NAME="NCC Digital Management System"
VITE_APP_VERSION="1.0.0"
```

---

## Database Setup

### 1. Create Database
```bash
# PostgreSQL
createdb ncc_database

# Or using psql
psql -U postgres -c "CREATE DATABASE ncc_database;"
```

### 2. Run Migrations
```bash
cd backend
npx prisma migrate deploy
```

### 3. Seed Initial Data (Optional)
```bash
npx prisma db seed
```

---

## Building for Production

### Backend Build
```bash
cd backend
npm install
npm run build
```

The compiled output will be in `backend/dist/`.

### Frontend Build
```bash
cd frontend
npm install
npm run build
```

The compiled output will be in `frontend/dist/`.

---

## Production Deployment Options

### Option 1: Docker Deployment (Recommended)

#### Dockerfile for Backend
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist
COPY prisma ./prisma

RUN npx prisma generate

EXPOSE 3001

CMD ["node", "dist/main.js"]
```

#### Dockerfile for Frontend
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: ncc_database
      POSTGRES_USER: ncc_user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://ncc_user:secure_password@postgres:5432/ncc_database
      JWT_SECRET: your-jwt-secret
      NODE_ENV: production
    ports:
      - "3001:3001"
    depends_on:
      - postgres

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### Option 2: Cloud Platform Deployment

#### Vercel (Frontend)
```bash
cd frontend
npx vercel --prod
```

#### Railway/Render (Backend)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy with automatic builds

#### AWS Elastic Beanstalk
```bash
# Install EB CLI
pip install awsebcli

# Initialize and deploy
eb init ncc-platform
eb create production
eb deploy
```

---

## Nginx Configuration

```nginx
# /etc/nginx/conf.d/ncc-platform.conf

# Frontend
server {
    listen 80;
    server_name your-domain.com;
    
    root /var/www/ncc-frontend;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
    
    location /uploads {
        alias /var/www/ncc-backend/uploads;
    }
}
```

---

## SSL/HTTPS Setup

### Using Let's Encrypt (Certbot)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d your-domain.com -d api.your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

---

## Process Management (PM2)

### Install PM2
```bash
npm install -g pm2
```

### Start Backend
```bash
cd backend
pm2 start dist/main.js --name "ncc-backend" -i max
pm2 save
pm2 startup
```

### PM2 Ecosystem File
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'ncc-backend',
    script: 'dist/main.js',
    instances: 'max',
    exec_mode: 'cluster',
    env_production: {
      NODE_ENV: 'production',
      PORT: 3001
    }
  }]
};
```

---

## Monitoring & Logging

### Application Logging
```bash
# View PM2 logs
pm2 logs ncc-backend

# Structured logging
pm2 logs ncc-backend --lines 100 --format
```

### System Monitoring
```bash
# PM2 monitoring
pm2 monit

# Resource usage
htop
```

### External Monitoring (Recommended)
- **Uptime**: UptimeRobot, Pingdom
- **APM**: New Relic, Datadog
- **Error Tracking**: Sentry
- **Log Management**: LogDNA, Papertrail

---

## Backup Strategy

### Database Backups
```bash
# Manual backup
pg_dump -U ncc_user ncc_database > backup_$(date +%Y%m%d).sql

# Automated daily backup (cron)
0 2 * * * pg_dump -U ncc_user ncc_database > /backups/ncc_$(date +\%Y\%m\%d).sql
```

### File Uploads Backup
```bash
# Sync to cloud storage
aws s3 sync /path/to/uploads s3://your-bucket/uploads --delete
```

---

## Security Checklist

### Before Deployment
- [ ] Change all default passwords
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Enable HTTPS only
- [ ] Configure CORS properly
- [ ] Set secure cookie options
- [ ] Enable rate limiting
- [ ] Disable debug mode

### Server Hardening
- [ ] Update all packages
- [ ] Configure firewall (ufw/iptables)
- [ ] Disable root SSH login
- [ ] Use SSH keys only
- [ ] Install fail2ban
- [ ] Enable automatic security updates

### Application Security
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (Prisma ORM)
- [ ] XSS prevention
- [ ] CSRF protection
- [ ] Secure file uploads
- [ ] Role-based access control

---

## Troubleshooting

### Common Issues

#### Database Connection Failed
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Verify connection string
psql "postgresql://user:password@localhost:5432/ncc_database"
```

#### Backend Not Starting
```bash
# Check logs
pm2 logs ncc-backend --lines 50

# Verify environment variables
node -e "console.log(process.env.DATABASE_URL)"
```

#### Frontend Build Errors
```bash
# Clear cache
rm -rf node_modules/.vite
npm run build
```

#### CORS Errors
- Verify `CORS_ORIGIN` in backend `.env`
- Check API URL in frontend configuration

---

## Health Checks

### Backend Health Endpoint
```bash
curl http://localhost:3001/api/health
```

### Database Health
```bash
curl http://localhost:3001/api/analytics/system-health
```

---

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Review application logs
3. Consult the API documentation
4. Contact the development team

---

**Last Updated**: January 2026
**Version**: 1.0.0
