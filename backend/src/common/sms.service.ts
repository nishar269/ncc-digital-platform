import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SmsService {
    private readonly logger = new Logger(SmsService.name);

    constructor(private configService: ConfigService) { }

    async sendOtp(phoneNumber: string, otp: string): Promise<boolean> {
        // In a real production app, you would integrate a provider like Twilio, Fast2SMS, or AWS SNS here.
        // Example: await twilio.messages.create({ ... })

        // For Development: We simulate SMS delivery by logging to the console.
        // This allows testing without purchasing SMS credits.

        this.logger.log(`==================================================`);
        this.logger.log(`📱 [SMS SIMULATION] Message to: ${phoneNumber}`);
        this.logger.log(`🔑 Your verification OTP is: ${otp}`);
        this.logger.log(`==================================================`);

        return true;
    }

    async sendWelcomeMessage(phoneNumber: string, name: string): Promise<boolean> {
        this.logger.log(`[SMS] Welcome message sent to ${phoneNumber} for ${name}`);
        return true;
    }
}
