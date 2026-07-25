import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initTransporter();
  }

  private initTransporter() {
    const user = process.env.SMTP_USER || process.env.MAIL_ACCOUNT;
    const pass = process.env.SMTP_PASS || process.env.MAIL_PASSWORD;
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587', 10);

    if (user && pass) {
      if (!host || host.includes('gmail')) {
        this.transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: { user, pass },
        });
        this.logger.log(`📧 MailService initialized with Gmail Service (${user})`);
      } else {
        this.transporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass },
        });
        this.logger.log(`📧 MailService initialized with SMTP host: ${host}:${port}`);
      }
    } else {
      this.logger.warn(
        `⚠️ SMTP credentials (SMTP_USER / MAIL_ACCOUNT, SMTP_PASS / MAIL_PASSWORD) not set in .env. Emails will be simulated.`,
      );
    }
  }

  async sendSubmissionConfirmation(toEmail: string, submissionId: string, message: string): Promise<boolean> {
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const previewUrl = `${appUrl}/preview/${submissionId}`;
    const fromAddress = process.env.SMTP_FROM || `"OOH Billboard Sharing" <noreply@landingpage.com>`;

    const subject = '🎉 Your Billboard Story Has Been Received!';
    const htmlContent = `
      <div style="font-family: 'Segoe UI', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0f172a; color: #f8fafc; border-radius: 12px;">
        <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #1e293b;">
          <h1 style="color: #38bdf8; font-size: 24px; margin: 0;">OOH Story Sharing</h1>
          <p style="color: #94a3b8; font-size: 14px; margin-top: 5px;">Thank you for submitting your message!</p>
        </div>
        
        <div style="padding: 24px 0;">
          <p style="font-size: 16px; line-height: 1.6;">Hello,</p>
          <p style="font-size: 16px; line-height: 1.6;">We have successfully received your submission for the 9:16 OOH Billboard Story.</p>
          
          <div style="background-color: #1e293b; border-left: 4px solid #38bdf8; padding: 16px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0; font-size: 13px; color: #94a3b8; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">Your Message:</p>
            <p style="margin: 8px 0 0 0; font-size: 15px; color: #f1f5f9; font-style: italic;">"${message}"</p>
          </div>

          <p style="font-size: 16px; line-height: 1.6;">You can view and share your billboard story using the link below:</p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${previewUrl}" target="_blank" style="background: linear-gradient(135deg, #0284c7, #2563eb); color: #ffffff; text-decoration: none; padding: 12px 28px; font-weight: bold; border-radius: 8px; display: inline-block; font-size: 15px;">
              ✨ View Billboard Story
            </a>
          </div>

          <p style="font-size: 13px; color: #64748b; margin-top: 20px;">If the button above does not work, copy and paste this URL into your browser:<br/><a href="${previewUrl}" style="color: #38bdf8;">${previewUrl}</a></p>
        </div>

        <div style="text-align: center; padding-top: 20px; border-top: 1px solid #1e293b; color: #64748b; font-size: 12px;">
          <p>© ${new Date().getFullYear()} OOH Story Sharing. All rights reserved.</p>
        </div>
      </div>
    `;

    // 1. Resend HTTPS REST API (Port 443 - Recommended for Render/Vercel)
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey) {
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || 'onboarding@resend.dev',
            to: [toEmail],
            subject,
            html: htmlContent,
          }),
        });

        if (response.ok) {
          const resData: any = await response.json();
          this.logger.log(`✅ Email sent via Resend HTTPS API to ${toEmail} (ID: ${resData?.id || 'ok'})`);
          return true;
        } else {
          const errText = await response.text();
          this.logger.warn(`⚠️ Resend API returned error: ${errText}`);
        }
      } catch (err: any) {
        this.logger.warn(`⚠️ Resend API connection error: ${err.message}`);
      }
    }

    // 2. Brevo HTTPS REST API (Port 443 - Alternative free HTTP API)
    const brevoApiKey = process.env.BREVO_API_KEY || process.env.SENDINBLUE_API_KEY;
    if (brevoApiKey) {
      try {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoApiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sender: { email: process.env.BREVO_FROM || 'noreply@landingpage.com', name: 'OOH Story Sharing' },
            to: [{ email: toEmail }],
            subject,
            htmlContent,
          }),
        });

        if (response.ok) {
          const resData: any = await response.json();
          this.logger.log(`✅ Email sent via Brevo HTTPS API to ${toEmail} (ID: ${resData?.messageId || 'ok'})`);
          return true;
        } else {
          const errText = await response.text();
          this.logger.warn(`⚠️ Brevo API returned error: ${errText}`);
        }
      } catch (err: any) {
        this.logger.warn(`⚠️ Brevo API connection error: ${err.message}`);
      }
    }

    // 3. Fallback to Nodemailer SMTP Transporter
    if (this.transporter) {
      try {
        const info = await this.transporter.sendMail({
          from: fromAddress,
          to: toEmail,
          subject,
          html: htmlContent,
        });
        this.logger.log(`✅ Email confirmation sent successfully via SMTP to ${toEmail} (MessageID: ${info.messageId})`);
        return true;
      } catch (error: any) {
        this.logger.warn(`⚠️ SMTP send failed (${error.message}). Fallback to simulation mode.`);
      }
    }

    // 4. Simulated Mail fallback
    this.logger.log(`[SIMULATED MAIL] Confirmation email for: ${toEmail} (Submission: ${submissionId})`);
    return true;
  }
}
