import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as sgMail from '@sendgrid/mail';

export interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

@Injectable()
export class EmailService {
    private readonly logger = new Logger(EmailService.name);
    private transporter: nodemailer.Transporter;

    constructor(private configService: ConfigService) {
        try {
            this.logger.log(`Initializing EmailService... ConfigService is ${!!this.configService}`);
            this.initializeTransporter();
        } catch (e) {
            this.logger.error('CRASH in EmailService constructor', e);
        }
    }

    private initializeTransporter() {
        // 1. Try SendGrid
        const sendGridKey = this.configService.get<string>('SENDGRID_API_KEY');
        if (sendGridKey && sendGridKey.startsWith('SG.')) {
            sgMail.setApiKey(sendGridKey);
            this.logger.log('Email Service: SendGrid configured');
            return;
        }

        // 2. Try SMTP
        const host = this.configService.get<string>('SMTP_HOST');
        const port = this.configService.get<number>('SMTP_PORT');
        const user = this.configService.get<string>('SMTP_USER');
        const pass = this.configService.get<string>('SMTP_PASS');

        if (!host || !user || !pass) {
            this.logger.warn('Email Service: No provider configured. Emails will be logged to console.');
            return;
        }

        this.transporter = nodemailer.createTransport({
            host,
            port: port || 587,
            secure: port === 465,
            auth: { user, pass },
        });

        this.transporter.verify((error) => {
            if (error) {
                this.logger.error('Email Service: SMTP connection failed:', error.message);
            } else {
                this.logger.log('Email Service: SMTP connected');
            }
        });
    }

    async sendEmail(options: EmailOptions): Promise<boolean> {
        try {
            // 1. Try SendGrid
            const sendGridKey = this.configService.get<string>('SENDGRID_API_KEY');
            if (sendGridKey && sendGridKey.startsWith('SG.')) {
                const from = this.configService.get<string>('SENDGRID_FROM_EMAIL') || 'no-reply@ncc-digital.com';
                await sgMail.send({
                    to: options.to,
                    from,
                    subject: options.subject,
                    text: options.text || '',
                    html: options.html,
                });
                this.logger.log(`Email sent via SendGrid to ${options.to}`);
                return true;
            }

            // 2. Try SMTP
            if (this.transporter) {
                const from = this.configService.get<string>('SMTP_FROM') ||
                    `NCC Digital <${this.configService.get<string>('SMTP_USER')}>`;

                await this.transporter.sendMail({
                    from,
                    to: options.to,
                    subject: options.subject,
                    html: options.html,
                    text: options.text,
                });

                this.logger.log(`Email sent via SMTP to ${options.to}`);
                return true;
            }

            // 3. Log to Console (Dev Mode)
            this.logger.warn(`[DEV MODE] Email to ${options.to}: ${options.subject}`);
            this.logger.log(`Content: ${options.html}`);
            return true;
        } catch (error) {
            this.logger.error(`Failed to send email to ${options.to}:`, error);
            // Don't crash the app, return false
            return false;
        }
    }

    async sendOtpEmail(to: string, name: string, otp: string): Promise<boolean> {
        const subject = '🔐 Your NCC Digital Verification Code';

        const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NCC Digital - OTP Verification</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fa;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header with gradient -->
        <tr>
            <td style="background: linear-gradient(135deg, #FF9933 0%, #2563EB 50%, #138808 100%); padding: 30px 40px; text-align: center;">
                <h1 style="margin: 0; color: white; font-size: 28px; font-weight: bold;">
                    🛡️ NCC Digital
                </h1>
                <p style="margin: 5px 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">
                    Management System
                </p>
            </td>
        </tr>
        
        <!-- Main Content -->
        <tr>
            <td style="padding: 40px;">
                <h2 style="margin: 0 0 20px; color: #1a1a1a; font-size: 24px;">
                    Verify Your Email
                </h2>
                
                <p style="margin: 0 0 20px; color: #4a4a4a; font-size: 16px; line-height: 1.6;">
                    Dear <strong>${name}</strong>,
                </p>
                
                <p style="margin: 0 0 30px; color: #4a4a4a; font-size: 16px; line-height: 1.6;">
                    Use the following verification code to complete your registration on NCC Digital Platform:
                </p>
                
                <!-- OTP Box -->
                <div style="background: linear-gradient(135deg, #2563EB 0%, #1d4ed8 100%); border-radius: 12px; padding: 30px; text-align: center; margin: 0 0 30px;">
                    <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: white;">
                        ${otp}
                    </span>
                </div>
                
                <p style="margin: 0 0 10px; color: #6b7280; font-size: 14px;">
                    ⏰ This code will expire in <strong>10 minutes</strong>.
                </p>
                
                <p style="margin: 0 0 30px; color: #6b7280; font-size: 14px;">
                    If you didn't request this code, please ignore this email.
                </p>
                
                <!-- Security Notice -->
                <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 0 8px 8px 0;">
                    <p style="margin: 0; color: #92400e; font-size: 13px;">
                        <strong>🔒 Security Tip:</strong> Never share this code with anyone. NCC officials will never ask for your OTP.
                    </p>
                </div>
            </td>
        </tr>
        
        <!-- Footer -->
        <tr>
            <td style="background-color: #1f2937; padding: 25px 40px; text-align: center;">
                <p style="margin: 0 0 10px; color: #9ca3af; font-size: 14px;">
                    🫡 Jai Hind! Unity and Discipline
                </p>
                <p style="margin: 0; color: #6b7280; font-size: 12px;">
                    National Cadet Corps Digital Platform
                </p>
            </td>
        </tr>
    </table>
</body>
</html>
        `;

        const text = `
NCC Digital - Email Verification

Dear ${name},

Your OTP code is: ${otp}

This code will expire in 10 minutes.

If you didn't request this code, please ignore this email.

Jai Hind!
NCC Digital Platform
        `;

        return this.sendEmail({ to, subject, html, text });
    }

    async sendWelcomeEmail(to: string, name: string): Promise<boolean> {
        const subject = '🎉 Welcome to NCC Digital Platform!';

        const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fa;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <tr>
            <td style="background: linear-gradient(135deg, #FF9933 0%, #2563EB 50%, #138808 100%); padding: 30px 40px; text-align: center;">
                <h1 style="margin: 0; color: white; font-size: 28px; font-weight: bold;">
                    🛡️ NCC Digital
                </h1>
            </td>
        </tr>
        <tr>
            <td style="padding: 40px;">
                <h2 style="margin: 0 0 20px; color: #1a1a1a; font-size: 24px;">
                    Welcome to NCC Digital, ${name}! 🎉
                </h2>
                
                <p style="margin: 0 0 20px; color: #4a4a4a; font-size: 16px; line-height: 1.6;">
                    Your account has been successfully verified. You can now access all features of the NCC Digital Management System.
                </p>
                
                <div style="background-color: #f0f9ff; border-radius: 12px; padding: 20px; margin: 20px 0;">
                    <h3 style="margin: 0 0 15px; color: #1e40af; font-size: 16px;">
                        What you can do now:
                    </h3>
                    <ul style="margin: 0; padding-left: 20px; color: #4a4a4a;">
                        <li style="margin-bottom: 8px;">Track your attendance records</li>
                        <li style="margin-bottom: 8px;">Register for camps and events</li>
                        <li style="margin-bottom: 8px;">Access and upload documents</li>
                        <li style="margin-bottom: 8px;">View announcements and updates</li>
                        <li>Chat with NCC AI Bot for guidance</li>
                    </ul>
                </div>
                
                <a href="${this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173'}/login" 
                   style="display: inline-block; background: linear-gradient(135deg, #2563EB 0%, #1d4ed8 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 20px;">
                    Login to Dashboard →
                </a>
            </td>
        </tr>
        <tr>
            <td style="background-color: #1f2937; padding: 25px 40px; text-align: center;">
                <p style="margin: 0; color: #9ca3af; font-size: 14px;">
                    🫡 Jai Hind! Unity and Discipline
                </p>
            </td>
        </tr>
    </table>
</body>
</html>
        `;

        return this.sendEmail({ to, subject, html });
    }
}
