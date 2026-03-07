import { Controller, Get, Query, Param } from '@nestjs/common';
import { HandbookService } from './handbook.service';

@Controller('handbook')
export class HandbookController {
    constructor(private readonly handbookService: HandbookService) {}

    @Get()
    async getHandbook(@Query('search') search?: string) {
        if (search) {
            return this.handbookService.searchHandbook(search);
        }
        return this.handbookService.getHandbook();
    }

    @Get(':id')
    async getSection(@Param('id') id: string) {
        return this.handbookService.getSection(id);
    }
}
