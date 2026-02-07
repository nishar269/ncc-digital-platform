import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

// In-memory storage for metrics (shared with analytics service)
interface ApiMetric {
    endpoint: string;
    method: string;
    statusCode: number;
    responseTime: number;
    timestamp: Date;
}

// Export metrics array for analytics service to access
export const apiMetricsStore: ApiMetric[] = [];
const MAX_METRICS = 10000;

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction) {
        const startTime = Date.now();

        // Hook into response finish
        res.on('finish', () => {
            const responseTime = Date.now() - startTime;

            // Extract endpoint (simplify for grouping)
            let endpoint = req.originalUrl.split('?')[0];
            // Replace UUIDs and IDs with placeholders
            endpoint = endpoint.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, ':id');
            endpoint = endpoint.replace(/\/\d+/g, '/:id');

            apiMetricsStore.push({
                endpoint,
                method: req.method,
                statusCode: res.statusCode,
                responseTime,
                timestamp: new Date(),
            });

            // Trim old metrics
            if (apiMetricsStore.length > MAX_METRICS) {
                apiMetricsStore.splice(0, apiMetricsStore.length - MAX_METRICS);
            }
        });

        next();
    }
}
