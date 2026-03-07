import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma';

@Injectable()
export class HandbookService {
    constructor(private prisma: PrismaService) {}

    async getHandbook() {
        return this.prisma.handbookSection.findMany({
            include: {
                content: {
                    orderBy: {
                        order: 'asc',
                    },
                },
            },
            orderBy: {
                order: 'asc',
            },
        });
    }

    async getSection(id: string) {
        return this.prisma.handbookSection.findUnique({
            where: { id },
            include: {
                content: {
                    orderBy: {
                        order: 'asc',
                    },
                },
            },
        });
    }

    async searchHandbook(query: string) {
        return this.prisma.handbookSection.findMany({
            where: {
                OR: [
                    { title: { contains: query, mode: 'insensitive' } },
                    {
                        content: {
                            some: {
                                OR: [
                                    { title: { contains: query, mode: 'insensitive' } },
                                    { text: { contains: query, mode: 'insensitive' } },
                                ],
                            },
                        },
                    },
                ],
            },
            include: {
                content: {
                    orderBy: {
                        order: 'asc',
                    },
                },
            },
            orderBy: {
                order: 'asc',
            },
        });
    }
}
