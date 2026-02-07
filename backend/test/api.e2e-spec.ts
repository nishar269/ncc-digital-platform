import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('API Endpoints (e2e)', () => {
    let app: INestApplication<App>;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.setGlobalPrefix('api');
        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true,
            }),
        );
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('Public Endpoints', () => {
        it('GET /api - should return welcome message', async () => {
            const response = await request(app.getHttpServer())
                .get('/api')
                .expect(200);

            expect(response.text).toBeDefined();
        });

        it('GET /api/health - should return health status', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/health')
                .expect(200);

            expect(response.body).toHaveProperty('status', 'ok');
            expect(response.body).toHaveProperty('timestamp');
            expect(response.body).toHaveProperty('uptime');
            expect(response.body).toHaveProperty('version');
        });

        it('GET /api/announcements/public - should return public announcements', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/announcements/public')
                .expect(200);

            expect(Array.isArray(response.body) || typeof response.body === 'object').toBe(true);
        });

        it('GET /api/gallery/public - should return public gallery items', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/gallery/public')
                .expect(200);

            expect(Array.isArray(response.body) || typeof response.body === 'object').toBe(true);
        });
    });

    describe('Protected Endpoints (should require auth)', () => {
        const protectedEndpoints = [
            { method: 'get', path: '/api/profile' },
            { method: 'get', path: '/api/attendance' },
            { method: 'get', path: '/api/documents' },
            { method: 'get', path: '/api/camps' },
            { method: 'get', path: '/api/notifications' },
            { method: 'get', path: '/api/calendar' },
            { method: 'get', path: '/api/achievements' },
            { method: 'get', path: '/api/medical' },
            { method: 'get', path: '/api/requests' },
        ];

        protectedEndpoints.forEach(({ method, path }) => {
            it(`${method.toUpperCase()} ${path} - should require authentication`, async () => {
                const response = await request(app.getHttpServer())
                [method](path);

                expect([401, 403]).toContain(response.status);
            });
        });
    });

    describe('Admin Protected Endpoints', () => {
        const adminEndpoints = [
            { method: 'get', path: '/api/admin/users' },
            { method: 'get', path: '/api/analytics/dashboard' },
            { method: 'get', path: '/api/reports/compliance' },
            { method: 'get', path: '/api/disciplinary' },
        ];

        adminEndpoints.forEach(({ method, path }) => {
            it(`${method.toUpperCase()} ${path} - should require admin authentication`, async () => {
                const response = await request(app.getHttpServer())
                [method](path);

                expect([401, 403]).toContain(response.status);
            });
        });
    });

    describe('Input Validation', () => {
        it('should reject malformed JSON', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/auth/login')
                .set('Content-Type', 'application/json')
                .send('{ invalid json }');

            expect([400, 500]).toContain(response.status);
        });

        it('should sanitize and reject XSS attempts in input', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/auth/register')
                .send({
                    email: '<script>alert("xss")</script>@test.com',
                    password: 'password123',
                });

            expect(response.status).toBe(400);
        });

        it('should handle large payload gracefully', async () => {
            const largePayload = { data: 'x'.repeat(100000) };
            const response = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send(largePayload);

            expect([400, 413, 500]).toContain(response.status);
        });
    });

    describe('Rate Limiting', () => {
        it('should handle multiple rapid requests', async () => {
            const requests = Array(10)
                .fill(null)
                .map(() =>
                    request(app.getHttpServer())
                        .get('/api/health')
                );

            const responses = await Promise.all(requests);

            // All should succeed or some should be rate-limited (429)
            responses.forEach(response => {
                expect([200, 429]).toContain(response.status);
            });
        });
    });

    describe('Error Handling', () => {
        it('should return 404 for non-existent routes', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/non-existent-endpoint-12345')
                .expect(404);

            expect(response.body.message).toBeDefined();
        });

        it('should return proper error format', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send({});

            expect(response.body).toHaveProperty('message');
            expect(response.body).toHaveProperty('statusCode');
        });
    });
});
