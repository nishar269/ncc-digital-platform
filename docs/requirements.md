# 🟥 NCC DIGITAL MANAGEMENT SYSTEM — REQUIREMENTS (SOURCE OF TRUTH)

> **This document is the SINGLE SOURCE OF TRUTH for all system requirements.**
> Every feature listed here is **MANDATORY** — nothing is optional.
> This is an **Operational-Grade Mandatory MVP**.

---

## 📋 TABLE OF CONTENTS

1. [Roles & Hierarchy](#-roles--hierarchy)
2. [Authentication, Security & Compliance](#-authentication-security--compliance)
3. [Cadet Profile & Records](#-cadet-profile--records)
4. [Attendance & Drill Management](#-attendance--drill-management)
5. [Camp Management](#-camp-management)
6. [Discipline, Performance & Achievements](#-discipline-performance--achievements)
7. [Emergency & Medical Module](#-emergency--medical-module)
8. [Document & Certificate Management](#-document--certificate-management)
9. [Communication & Notifications](#-communication--notifications)
10. [Calendar & Scheduling](#-calendar--scheduling)
11. [Requests & Grievance System](#-requests--grievance-system)
12. [Search, Filters & Reporting](#-search-filters--reporting)
13. [Learning, Alumni & AI Support](#-learning-alumni--ai-support)
14. [System Settings](#-system-settings)
15. [Analytics, Backup & Resilience](#-analytics-backup--resilience)

---

## 👥 ROLES & HIERARCHY

### Role Definitions

| Role | Access Level | Description |
|------|--------------|-------------|
| **Super Admin** | Full System | Platform administrator, all colleges/units |
| **ANO** | Unit Level | Associate NCC Officer, manages cadets |
| **Senior Cadet** | Limited Admin | SU/JUO/UO - can mark attendance, limited admin |
| **Junior Cadet** | Self Only | View own data, apply for camps, submit requests |
| **Alumni** | Limited Read | View achievements, mentorship, limited access |

### Hierarchy Rules

- Super Admin > ANO > Senior Cadet > Junior Cadet
- Multi-college support required
- Multi-unit support required
- Passed-out cadets → archived (NOT deleted)
- Role transitions must be logged

---

## 🔐 AUTHENTICATION, SECURITY & COMPLIANCE

### Registration & Login

- [x] Regimental-number–based registration
- [x] Login / Register toggle UI
- [x] OTP verification (email-based)
- [x] 2-step verification
- [x] JWT authentication (Access + Refresh tokens)
- [x] Password hashing (bcrypt)

### Access Control

- [x] Role-based access control (RBAC)
- [x] Role-based data masking
- [x] Route guards (frontend + backend)

### Compliance

- [x] Annual code of conduct acknowledgement (timestamped)
- [x] Consent during registration
- [x] Audit logs (who / what / when)
- [x] Soft delete + archival (never hard delete)
- [x] Legal watermark on downloads

---

## 👤 CADET PROFILE & RECORDS

### Personal Information

- Full name
- Date of birth
- Blood group
- Address
- Contact details
- Emergency contact
- Photo (PNG/JPG, max 2MB)

### NCC Information

- Regimental number (unique per unit)
- Rank
- Wing (Army/Navy/Air)
- Year of enrollment
- College/Institution
- Unit/Battalion

### Documents

- Educational documents (PDF)
- NCC certificates
- ID proofs
- Camp certificates

### Rules

- **Edit limit**: Twice per year (for cadets)
- **ANO access**: Can view/edit all cadets in unit
- **Cadet access**: Own data only
- **Regimental number**: Must be unique within unit

---

## 📋 ATTENDANCE & DRILL MANAGEMENT

### Attendance Types

- Morning parade
- Evening parade
- Special drills
- Camp attendance

### Features

- [x] Mark attendance (ANO/Senior Cadet only)
- [x] Online + offline attendance support
- [x] Auto-sync when internet returns
- [x] Drill type selection
- [x] Instructor remarks

### Calculations

- [x] Monthly attendance percentage
- [x] Yearly attendance percentage
- [x] Eligibility calculation (exams & camps)

### Thresholds (Configurable)

| Certificate | Minimum Attendance |
|-------------|-------------------|
| C Certificate | 75% |
| B Certificate | 80% |
| Camp Eligibility | 75% |

### Reports

- [x] Attendance history (cadet view)
- [x] PDF attendance reports
- [x] Cached access during downtime

---

## 🏕️ CAMP MANAGEMENT

### Camp Types

- Annual Training Camp (ATC)
- Combined Annual Training Camp (CATC)
- National Integration Camp (NIC)
- Trekking camps
- Adventure camps
- Republic Day Camp (RDC)
- Special camps

### Features

- [x] Camp creation by ANO
- [x] Camp eligibility auto-check
- [x] Camp registration by cadets
- [x] Selection status (Selected / Waiting / Rejected)
- [x] Camp attendance tracking
- [x] Camp medical readiness flag
- [x] Camp certificate upload
- [x] Permanent camp history

### Eligibility Rules

- Minimum attendance % (configurable)
- No pending disciplinary actions
- Medical clearance
- Previous camp participation (for advanced camps)

---

## 🏅 DISCIPLINE, PERFORMANCE & ACHIEVEMENTS

### Positive Records

- Awards & appreciations
- Leadership roles held
- Camp performance remarks
- Special mentions
- Competitions won

### Disciplinary Records

- **Restricted visibility** (ANO only)
- Incident description
- Date of incident
- Action taken
- Status (resolved/pending)

### Gallery

- Achievement image gallery
- Home page image slider
- ANO can add/edit/delete images

---

## 🩺 EMERGENCY & MEDICAL MODULE

### Medical Information

- Blood group
- Known allergies
- Medical conditions
- Medications
- Doctor contact
- Health insurance details

### Emergency Contacts

- Primary contact (name, relation, phone)
- Secondary contact (name, relation, phone)

### Rules

- **Restricted visibility** (ANO + concerned cadet only)
- **Offline availability** during camps
- **Quick access** in emergencies

---

## 📂 DOCUMENT & CERTIFICATE MANAGEMENT

### Supported Documents

- Identity proof (Aadhar/PAN)
- Educational certificates
- NCC enrollment form
- Camp certificates
- Achievement certificates
- Medical certificates

### Features

- [x] Upload images & PDFs
- [x] Secure storage (S3/MinIO)
- [x] Admin view/download
- [x] Expiry date tracking
- [x] Auto reminders before expiry
- [x] Restore from archive
- [x] Download watermarking

### Limits

- Max file size: 5MB per document
- Supported formats: PDF, PNG, JPG, JPEG

---

## 📢 COMMUNICATION & NOTIFICATIONS

### Announcement Types

- General announcements
- Urgent notices
- Camp notifications
- Exam reminders
- Event invitations

### Notification Channels

- [x] In-app notifications (WebSocket)
- [x] Email alerts (SMTP)
- [x] SMS alerts (optional, Twilio/Fast2SMS)

### Features

- [x] Role-based visibility
- [x] Priority levels (Low/Medium/High/Urgent)
- [x] Cached announcements (offline)
- [x] Read receipts
- [x] Zero "missed information" system

---

## 🗓️ CALENDAR & SCHEDULING

### Event Types

- Drill schedules
- Camp dates
- Exam schedules
- Holidays
- Special events
- Deadlines

### Views

- Monthly view
- Weekly view
- List view
- Cadet & ANO separate views

### Features

- [x] Event creation (ANO only)
- [x] Reminders before events
- [x] Sync with attendance system
- [x] Export calendar (iCal)

---

## 🧾 REQUESTS & GRIEVANCE SYSTEM

### Request Types

- Leave requests
- Attendance correction requests
- Document re-verification requests
- Camp application requests
- General requests

### Workflow

1. Cadet submits request
2. ANO/Senior reviews
3. Approve/Reject with remarks
4. Notification to cadet
5. Full history preserved

### Features

- [x] Request status tracking
- [x] Approval/rejection remarks
- [x] Appeal mechanism
- [x] Request history

---

## 📊 SEARCH, FILTERS & REPORTING

### Search Criteria

- Regimental number
- Name
- Rank
- Year
- Wing
- College/Unit

### Filters

- Attendance percentage ranges
- Camp eligibility status
- Certificate level
- Active/Archived status

### Reports

- [x] Compliance snapshot dashboard
- [x] Attendance reports
- [x] Camp participation reports
- [x] Unit strength reports

### Export Formats

- PDF (with watermark)
- Excel (XLSX)
- Battalion/HQ-ready formats

---

## 🎓 LEARNING, ALUMNI & AI SUPPORT

### Learning Resources

- Notes sharing
- Important questions
- Drill instructions
- NCC handbook reference

### AI Bot Features

- NCC handbook-based responses only
- Question-answer support
- Certificate exam preparation
- Drill & parade information
- NCC history & facts

### Alumni Features

- Alumni guidance & Q&A
- Senior–junior mentorship
- Career guidance
- Limited read access

### AI Rules

- NCC-only responses (no general chat)
- Rate-limited per cadet
- Source attribution

---

## ⚙️ SYSTEM SETTINGS

### Configurable Settings

- Attendance thresholds
- Edit limits per year
- Camp eligibility rules
- Notification preferences
- File size limits
- Session timeout duration

### Unit-Level Customization

- Unit name & code
- Battalion details
- College information
- Contact details

---

## 📈 ANALYTICS, BACKUP & RESILIENCE

### Analytics

- Usage analytics (attendance marking frequency)
- Camp participation trends
- Announcement read rates
- System usage metrics

### Backup

- [x] Automated daily backups
- [x] Encrypted backup storage
- [x] Backup retention policy (30 days)
- [x] Manual backup trigger

### Resilience

- [x] Read-only mode during downtime
- [x] Offline attendance caching
- [x] Auto-reconnection
- [x] Disaster recovery ready

### Future Support

- Localization (Hindi, regional languages)
- Integration hooks (email, SMS, storage)
- API documentation

---

## 🛠️ TECH STACK (LOCKED)

### Frontend
- **Framework**: React.js + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **State**: Redux Toolkit + React Query
- **Offline**: IndexedDB

### Backend
- **Framework**: Node.js + NestJS
- **ORM**: Prisma
- **Auth**: JWT + bcrypt
- **Validation**: class-validator

### Database
- **Primary**: PostgreSQL
- **Vector DB**: Pinecone/Qdrant (for AI)
- **Cache**: Redis (optional)

### Storage
- **Files**: AWS S3 / MinIO
- **Images**: Sharp (processing)

### AI
- **Model**: OpenAI API (GPT)
- **Architecture**: RAG
- **Source**: NCC Handbook

### Notifications
- **In-App**: Socket.IO
- **Email**: Nodemailer + SMTP
- **SMS**: Twilio / Fast2SMS

### DevOps
- **Container**: Docker
- **CI/CD**: GitHub Actions
- **Proxy**: Nginx
- **Hosting**: AWS/Azure/GCP

---

## 📅 BUILD PHASES

| Phase | Description | Timeline |
|-------|-------------|----------|
| 0 | Project Foundation | Day 1 |
| 1 | Auth + Roles | Day 2-3 |
| 2 | Cadet Profile & Documents | Day 4-6 |
| 3 | Attendance (Core) | Day 7-10 |
| 4 | Announcements & Notifications | Day 11-12 |
| 5 | Camp Management | Day 13-15 |
| 6 | Discipline & Achievements | Day 16-17 |
| 7 | Medical & Emergency | Day 18 |
| 8 | Requests & Grievances | Day 19 |
| 9 | Calendar & Reports | Day 20-21 |
| 10 | NCC AI Bot | Day 22-24 |
| 11 | Analytics & Hardening | Day 25-27 |
| 12 | Final Testing | Day 28 |

---

## ✅ VERSION

- **Document Version**: 1.0.0
- **Last Updated**: 2025-01-24
- **Status**: LOCKED (Mandatory MVP)

---

> 🫡 **Remember**: This document is law. Everything here MUST be built.
