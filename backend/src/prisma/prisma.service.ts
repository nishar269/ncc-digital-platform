import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as pg from 'pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        let connectionString = process.env.DATABASE_URL;
        // Handle IPv6 localhost issue
        if (connectionString && connectionString.includes('@localhost')) {
            connectionString = connectionString.replace('@localhost', '@127.0.0.1');
        }

        const pool = new pg.Pool({ connectionString });
        const adapter = new PrismaPg(pool);
        super({ adapter });
    }

    async onModuleInit() {
        await this.$connect();
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }

    // Utility for soft delete
    async softDelete(model: string, id: string) {
        return (this as any)[model].update({
            where: { id },
            data: { archivedAt: new Date() },
        });
    }
}
