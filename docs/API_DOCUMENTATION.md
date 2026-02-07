# 📖 NCC Digital Management System - API Documentation

## Base URL
```
Production: https://api.your-domain.com/api
Development: http://localhost:3001/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## Auth Endpoints

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "cadet@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+919876543210",
  "role": "SENIOR_CADET",
  "regimentalNumber": "NCC/2024/001",
  "wing": "ARMY",
  "enrollmentYear": 2024
}
```

**Response**: `201 Created`
```json
{
  "id": "uuid",
  "email": "cadet@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "SENIOR_CADET",
  "isVerified": false
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "cadet@example.com",
  "password": "SecurePassword123!"
}
```

**Response**: `200 OK`
```json
{
  "accessToken": "jwt-token",
  "refreshToken": "refresh-token",
  "user": {
    "id": "uuid",
    "email": "cadet@example.com",
    "role": "SENIOR_CADET"
  }
}
```

### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "refresh-token"
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

---

## Profile Endpoints

### Get Profile
```http
GET /profile
Authorization: Bearer <token>
```

### Update Profile
```http
PATCH /profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+919876543210",
  "dateOfBirth": "2000-01-15",
  "address": "123 Main St, City"
}
```

---

## Attendance Endpoints

### Get My Attendance
```http
GET /attendance?month=1&year=2026
Authorization: Bearer <token>
```

### Mark Attendance (ANO/Admin)
```http
POST /attendance/mark
Authorization: Bearer <token>
Content-Type: application/json

{
  "date": "2026-01-24",
  "type": "MORNING",
  "records": [
    { "userId": "uuid1", "status": "PRESENT" },
    { "userId": "uuid2", "status": "ABSENT" },
    { "userId": "uuid3", "status": "LATE" }
  ]
}
```

### Get Attendance Stats
```http
GET /attendance/stats?userId=uuid&year=2026
Authorization: Bearer <token>
```

---

## Camp Endpoints

### List Camps
```http
GET /camps?status=UPCOMING&page=1&limit=10
Authorization: Bearer <token>
```

### Get Camp Details
```http
GET /camps/:id
Authorization: Bearer <token>
```

### Create Camp (ANO/Admin)
```http
POST /camps
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Republic Day Camp 2026",
  "type": "RDC",
  "location": "Delhi Cantonment",
  "startDate": "2026-01-15",
  "endDate": "2026-01-26",
  "description": "Annual Republic Day Camp",
  "eligibilityCriteria": {
    "minAttendance": 75,
    "noDisciplinaryIssues": true
  },
  "maxParticipants": 50
}
```

### Apply for Camp
```http
POST /camps/:id/apply
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "I am interested in participating..."
}
```

### Review Application (ANO/Admin)
```http
PATCH /camps/applications/:applicationId
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "APPROVED",
  "remarks": "Application approved based on performance"
}
```

---

## Document Endpoints

### Upload Document
```http
POST /documents/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

name: "NCC Certificate"
type: "CERTIFICATE"
file: <file>
expiryDate: "2027-01-01" (optional)
```

### Get My Documents
```http
GET /documents
Authorization: Bearer <token>
```

### Download Document
```http
GET /documents/:id/download
Authorization: Bearer <token>
```

---

## Achievement Endpoints

### List Achievements
```http
GET /achievements?userId=uuid
Authorization: Bearer <token>
```

### Create Achievement
```http
POST /achievements
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Best Cadet Award 2025",
  "type": "AWARD",
  "description": "Received best cadet award at state level",
  "date": "2025-12-15",
  "level": "STATE"
}
```

---

## Gallery Endpoints

### List Gallery Images
```http
GET /gallery?category=CAMPS&page=1&limit=20
Authorization: Bearer <token>
```

### Upload Image (ANO/Admin)
```http
POST /gallery/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

title: "RDC 2025 Group Photo"
category: "CAMPS"
description: "Group photo at RDC 2025"
image: <file>
```

---

## AI Bot Endpoints

### Ask Question
```http
POST /ai/ask
Authorization: Bearer <token>
Content-Type: application/json

{
  "question": "What is the NCC motto?",
  "conversationId": "optional-uuid"
}
```

**Response**: `200 OK`
```json
{
  "conversationId": "uuid",
  "messageId": "uuid",
  "answer": "The NCC motto is 'Unity and Discipline'...",
  "sources": ["NCC Motto and Song"],
  "confidence": 0.9,
  "suggestedQuestions": [
    "What is the NCC pledge?",
    "When was NCC established?"
  ]
}
```

### Get Suggestions
```http
GET /ai/suggestions
Authorization: Bearer <token>
```

---

## Reports Endpoints (ANO/Admin)

### Search Cadets
```http
GET /reports/search/cadets?query=john&wing=ARMY&minAttendance=75
Authorization: Bearer <token>
```

### Get Compliance Summary
```http
GET /reports/compliance
Authorization: Bearer <token>
```

### Export Cadets CSV
```http
GET /reports/export/cadets?wing=ARMY
Authorization: Bearer <token>
```

---

## Analytics Endpoints (Super Admin)

### Get Dashboard Stats
```http
GET /analytics/dashboard?timeframe=month
Authorization: Bearer <token>
```

**Response**: `200 OK`
```json
{
  "totalUsers": 150,
  "activeUsers": 142,
  "totalCadets": 120,
  "verifiedCadets": 115,
  "newUsersToday": 3,
  "avgAttendanceRate": 82,
  "totalCamps": 12,
  "aiBotQueries": 456
}
```

### Get System Health
```http
GET /analytics/system-health
Authorization: Bearer <token>
```

### Get API Usage
```http
GET /analytics/api-usage?timeframe=week
Authorization: Bearer <token>
```

---

## Medical Endpoints

### Get Medical Info
```http
GET /medical
Authorization: Bearer <token>
```

### Update Medical Info
```http
PATCH /medical
Authorization: Bearer <token>
Content-Type: application/json

{
  "bloodGroup": "B_POSITIVE",
  "allergies": "Penicillin",
  "medicalConditions": "Asthma"
}
```

### Update Emergency Contact
```http
PATCH /medical/emergency
Authorization: Bearer <token>
Content-Type: application/json

{
  "emergencyName": "Jane Doe",
  "emergencyRelation": "Mother",
  "emergencyPhone": "+919876543211"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": ["email must be an email"],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "You do not have permission to access this resource"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Rate limit exceeded. Please try again later."
}
```

---

## Rate Limits

| Endpoint | Limit |
|----------|-------|
| Authentication | 10 requests/minute |
| AI Bot | 20 questions/hour |
| File Upload | 10 uploads/minute |
| General API | 100 requests/minute |

---

## Pagination

Paginated endpoints accept:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

Response includes:
```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 150,
    "totalPages": 15
  }
}
```

---

## Roles

| Role | Code | Description |
|------|------|-------------|
| Super Admin | `SUPER_ADMIN` | Full system access |
| ANO | `ANO` | Associate NCC Officer |
| Senior Cadet | `SENIOR_CADET` | College-level cadet |
| Junior Cadet | `JUNIOR_CADET` | School-level cadet |
| Alumni | `ALUMNI` | Former cadet |

---

**Version**: 1.0.0
**Last Updated**: January 2026
