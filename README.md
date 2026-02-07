# 🎖️ NCC Digital Management System

A comprehensive web-based platform for managing National Cadet Corps (NCC) activities, designed to streamline cadet management, attendance tracking, camp registration, and administrative tasks.

![NCC Platform](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Node](https://img.shields.io/badge/Node-18.x-brightgreen)

## 🌟 Features

### 👥 User Management & Authentication
- Multi-role system: Super Admin, ANO, Senior Cadet, Junior Cadet, Alumni
- JWT-based authentication with refresh tokens
- OTP verification for email
- Role-based access control (RBAC)

### 📋 Attendance System
- Morning/Evening/Special/Camp attendance types
- QR code-based marking
- Monthly & yearly statistics
- Eligibility calculations for exams and camps

### 🏕️ Camp Management
- Camp registration with eligibility validation
- Application workflow (Apply → Review → Approve/Reject)
- Automated status updates
- Camp attendance tracking

### 📄 Document Management
- Secure document upload with watermarking
- Document expiry tracking
- Support for certificates, ID proofs, medical records

### 🏆 Achievements & Gallery
- Track awards, certificates, competitions
- Photo gallery with lightbox viewer
- Category-based organization

### 🤖 NCC AI Assistant
- RAG-style Q&A about NCC topics
- 15+ knowledge base categories
- Rate limiting & conversation history
- Confidence scoring

### 📊 Analytics Dashboard
- Real-time system metrics
- User activity tracking
- API usage monitoring
- System health status

### 📱 Additional Features
- Announcements & notifications
- Calendar events
- Medical & emergency contacts
- Disciplinary records (confidential)
- Advanced search & reporting
- CSV export functionality

---

## 🏗️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Redux Toolkit** for state management
- **React Query** for server state
- **React Router** for navigation
- **Lucide Icons**

### Backend
- **NestJS** framework
- **Prisma ORM** with PostgreSQL
- **JWT** authentication
- **Class Validator** for DTO validation
- **Scheduled Tasks** for automation

### Infrastructure
- **Docker** & Docker Compose
- **Nginx** for reverse proxy
- **PM2** for process management
- **PostgreSQL** database

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18.x or higher
- npm 9.x or higher
- PostgreSQL 14.x or higher

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-repo/ncc-platform.git
cd ncc-platform
```

2. **Install dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **Configure environment**
```bash
# Backend
cd backend
cp .env.production.example .env
# Edit .env with your database credentials and secrets
```

4. **Setup database**
```bash
cd backend
npx prisma migrate dev
npx prisma db seed  # Optional: seed sample data
```

5. **Start development servers**
```bash
# Option 1: Using root script (starts both)
cd ..  # Go to root
node scripts/start-dev.js

# Option 2: Start separately
# Backend (Terminal 1)
cd backend
npm run start:dev

# Frontend (Terminal 2)
cd frontend
npm run dev
```

6. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- Health Check: http://localhost:3000/api/health

---

## 🛠️ Utility Scripts

From the project root:

```bash
# Pre-deployment health check
node scripts/health-check.js

# Database backup
node scripts/backup-db.js

# Start both dev servers
node scripts/start-dev.js
```

---

## 🐳 Docker Deployment

```bash
# Copy environment file
cp .env.example .env

# Build and start containers
docker-compose up -d

# Run database migrations
docker-compose exec backend npx prisma migrate deploy

# View logs
docker-compose logs -f

# Access the application
# Frontend: http://localhost
# Backend: http://localhost:3001
```

---

## 📁 Project Structure

```
ncc-platform/
├── backend/
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── profile/        # Profile management
│   │   ├── attendance/     # Attendance tracking
│   │   ├── camps/          # Camp management
│   │   ├── documents/      # Document storage
│   │   ├── achievements/   # Awards & achievements
│   │   ├── gallery/        # Photo gallery
│   │   ├── ai/             # NCC AI Bot
│   │   ├── analytics/      # System analytics
│   │   ├── reports/        # Search & reporting
│   │   └── ...
│   ├── prisma/             # Database schema
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── store/          # Redux store
│   │   ├── types/          # TypeScript types
│   │   └── ...
│   ├── nginx.conf          # Nginx configuration
│   └── Dockerfile
├── docs/
│   ├── requirements.md     # Feature requirements
│   ├── API_DOCUMENTATION.md
│   ├── DEPLOYMENT.md
│   └── BUILD_PROGRESS.md
├── docker-compose.yml
└── README.md
```

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [Requirements](./docs/requirements.md) | Complete feature specifications |
| [API Documentation](./docs/API_DOCUMENTATION.md) | REST API endpoints |
| [Deployment Guide](./docs/DEPLOYMENT.md) | Production deployment steps |
| [Build Progress](./docs/BUILD_PROGRESS.md) | Development progress tracker |
| [Security Audit](./docs/SECURITY_AUDIT.md) | Pre-deployment security checklist |


---

## � Default Roles

| Role | Description | Access Level |
|------|-------------|--------------|
| `SUPER_ADMIN` | System administrator | Full access |
| `ANO` | Associate NCC Officer | Administrative access |
| `SENIOR_CADET` | College-level cadet | Standard access |
| `JUNIOR_CADET` | School-level cadet | Limited access |
| `ALUMNI` | Former cadet | View-only access |

---

## 🛠️ Development

### Running Tests
```bash
# Backend tests
cd backend
npm run test

# E2E tests
npm run test:e2e

# Frontend tests
cd frontend
npm run test
```

### Building for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

### Code Quality
```bash
# Linting
npm run lint

# Type checking
npm run typecheck
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## � Support

For support and questions:
- Create an issue on GitHub
- Email: support@nccplatform.com

---

**Built by Nishar with ❤️ for the National Cadet Corps**

*"Unity and Discipline" - एकता और अनुशासन*
