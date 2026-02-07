import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('AuthController (e2e)', () => {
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

    describe('/api/auth/register (POST)', () => {
        const validRegistration = {
            email: `test_${Date.now()}@ncc.edu`,
            password: 'SecurePass123!',
            firstName: 'Test',
            lastName: 'Cadet',
            nccId: `NCC${Date.now()}`,
            phone: '9876543210',
            dateOfBirth: '2000-01-15',
            wing: 'ARMY',
            rank: 'CADET',
            enrollmentYear: 2024,
            expectedGraduationYear: 2027,
        };

        it('should reject registration with missing required fields', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/auth/register')
                .send({})
                .expect(400);

            expect(response.body.message).toBeDefined();
        });

        it('should reject registration with invalid email', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/auth/register')
                .send({ ...validRegistration, email: 'invalid-email' })
                .expect(400);

            expect(response.body.message).toContain('email');
        });

        it('should reject registration with weak password', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/auth/register')
                .send({ ...validRegistration, password: '123' })
                .expect(400);

            expect(response.body.message).toBeDefined();
        });
    });

    describe('/api/auth/login (POST)', () => {
        it('should reject login with invalid credentials', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send({
                    email: 'nonexistent@test.com',
                    password: 'wrongpassword',
                })
                .expect(401);

            expect(response.body.message).toBeDefined();
        });

        it('should reject login with missing credentials', async () => {
            const response = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send({})
                .expect(400);

            expect(response.body.message).toBeDefined();
        });
    });

    describe('/api/health (GET)', () => {
        it('should return health status', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/health')
                .expect(200);

            expect(response.body.status).toBe('ok');
            expect(response.body.timestamp).toBeDefined();
            expect(response.body.uptime).toBeDefined();
        });
    });

    describe('Protected Routes', () => {
        it('should reject access to protected routes without token', async () => {
            await request(app.getHttpServer())
                .get('/api/profile')
                .expect(401);
        });

        it('should reject access with invalid token', async () => {
            await request(app.getHttpServer())
                .get('/api/profile')
                .set('Authorization', 'Bearer invalid-token')
                .expect(401);
        });
    });
});
