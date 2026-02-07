# 🔒 NCC Platform Security Audit Checklist

## Pre-Deployment Security Review

Use this checklist before deploying to production. Check each item and document any issues.

---

## 1. Authentication & Authorization

### JWT Security
- [ ] JWT secrets are at least 32 characters long
- [ ] JWT secrets are randomly generated (not predictable)
- [ ] Access tokens have short expiry (15 minutes recommended)
- [ ] Refresh tokens are stored securely
- [ ] Token rotation is implemented

### Password Security
- [ ] Passwords are hashed using bcrypt (cost factor ≥ 10)
- [ ] Password minimum length is enforced (8+ characters)
- [ ] Password complexity requirements are in place
- [ ] Passwords are never logged or exposed in errors
- [ ] Account lockout after failed attempts is configured

### RBAC Verification
- [ ] All routes have appropriate role guards
- [ ] Super Admin routes are protected
- [ ] ANO-only routes are verified
- [ ] Cadet data isolation is enforced

---

## 2. Input Validation & Sanitization

### Request Validation
- [ ] All DTOs have proper class-validator decorators
- [ ] Whitelist validation is enabled (forbidNonWhitelisted: true)
- [ ] File upload types are restricted
- [ ] File upload sizes are limited
- [ ] Query parameters are validated

### XSS Prevention
- [ ] User input is sanitized before storage
- [ ] Output is properly escaped
- [ ] Content-Type headers are set correctly
- [ ] CSP headers are configured

### SQL Injection
- [ ] Prisma ORM is used consistently (parameterized queries)
- [ ] No raw SQL with user input
- [ ] Query parameters are typed

---

## 3. API Security

### Rate Limiting
- [ ] Global rate limiting is enabled
- [ ] Auth endpoints have stricter limits
- [ ] AI Bot has 20 questions/hour limit
- [ ] API abuse protection is in place

### CORS Configuration
- [ ] CORS_ORIGIN is set to specific domain (not *)
- [ ] Credentials are only allowed for trusted origins
- [ ] Preflight requests are handled

### Security Headers
- [ ] X-Frame-Options: DENY
- [ ] X-Content-Type-Options: nosniff
- [ ] X-XSS-Protection: 1; mode=block
- [ ] Referrer-Policy: strict-origin-when-cross-origin
- [ ] Strict-Transport-Security (HTTPS only)

---

## 4. Data Protection

### Sensitive Data
- [ ] Medical information is access-controlled
- [ ] Disciplinary records are restricted
- [ ] Personal data is encrypted at rest
- [ ] Passwords are never returned in API responses
- [ ] Audit logs don't contain sensitive data

### File Security
- [ ] Uploaded files are stored outside web root
- [ ] File names are sanitized
- [ ] File type validation uses magic numbers (not just extension)
- [ ] Files are scanned for malware (if applicable)

### Database Security
- [ ] Database user has minimal required permissions
- [ ] Database is not publicly accessible
- [ ] Connection uses SSL in production
- [ ] Backups are encrypted

---

## 5. Infrastructure Security

### Server Hardening
- [ ] OS is up to date with security patches
- [ ] Unnecessary services are disabled
- [ ] Firewall is configured (only 80, 443, SSH)
- [ ] SSH uses key authentication only
- [ ] Root login is disabled

### Docker Security (if applicable)
- [ ] Images are from trusted sources
- [ ] Containers run as non-root user
- [ ] Secrets are not in Dockerfile
- [ ] Network is properly segmented

### HTTPS/TLS
- [ ] SSL certificate is valid and not self-signed
- [ ] TLS 1.2+ is enforced
- [ ] HTTP redirects to HTTPS
- [ ] HSTS is enabled

---

## 6. Monitoring & Logging

### Logging
- [ ] Authentication attempts are logged
- [ ] Failed login attempts are tracked
- [ ] API errors are logged with context
- [ ] Sensitive data is not logged
- [ ] Logs are rotated and archived

### Monitoring
- [ ] System health endpoints are accessible
- [ ] Uptime monitoring is configured
- [ ] Error tracking is set up (Sentry, etc.)
- [ ] Alerting is configured for critical issues

---

## 7. Backup & Recovery

### Backups
- [ ] Database backups are automated
- [ ] Backup restoration is tested
- [ ] Backups are stored in separate location
- [ ] Backup encryption is enabled

### Disaster Recovery
- [ ] Recovery procedure is documented
- [ ] Recovery time objective (RTO) is defined
- [ ] Data loss tolerance (RPO) is defined

---

## 8. Code Review

### Dependencies
- [ ] npm audit shows no high/critical vulnerabilities
- [ ] Dependencies are up to date
- [ ] No unnecessary dependencies
- [ ] Lock files are committed

### Code Quality
- [ ] No hardcoded secrets in code
- [ ] Environment variables are used for configuration
- [ ] Error messages don't leak sensitive information
- [ ] Debug code is removed

---

## Audit Sign-off

| Item | Reviewer | Date | Status |
|------|----------|------|--------|
| Authentication | | | ⬜ |
| Input Validation | | | ⬜ |
| API Security | | | ⬜ |
| Data Protection | | | ⬜ |
| Infrastructure | | | ⬜ |
| Monitoring | | | ⬜ |
| Backups | | | ⬜ |
| Code Review | | | ⬜ |

---

## Issues Found

| # | Severity | Description | Status | Resolution |
|---|----------|-------------|--------|------------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

---

**Audit Completed By:** ____________________  
**Date:** ____________________  
**Next Review Due:** ____________________
