import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
    @Get()
    getHello(): string {
        return 'POS System API V1';
    }

    @Get('health')
    healthCheck(): object {
        return { status: 'ok', timestamp: new Date().toISOString() };
    }
}
