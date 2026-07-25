import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as dns from 'dns';

// Custom DNS lookup that forces family: 4 (IPv4) for Nodemailer to prevent ENETUNREACH on IPv6-less networks
const ipv4Lookup = (hostname: string, opts: any, cb: any) => {
  if (typeof opts === 'function') {
    cb = opts;
    opts = {};
  }
  dns.lookup(hostname, { ...opts, family: 4, all: opts ? opts.all : false }, cb);
};

try {
  dns.setDefaultResultOrder('ipv4first');
} catch (e) {}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initTransporter();
  }

  private initTransporter() {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (host && user && pass) {
      const isGmail = host.includes('gmail.com');

      const config: any = isGmail
        ? {
            service: 'gmail',
            auth: { user, pass },
            family: 4,
            connectionTimeout: 10000, // 10s timeout
            greetingTimeout: 5000,
            socketTimeout: 15000,
            tls: {
              rejectUnauthorized: false,
            },
          }
        : {
            host,
            port,
            secure: port === 465,
            auth: { user, pass },
            family: 4,
            lookup: ipv4Lookup,
            connectionTimeout: 10000,
            greetingTimeout: 5000,
            socketTimeout: 15000,
            tls: {
              rejectUnauthorized: false,
            },
          };

      this.transporter = nodemailer.createTransport(config);
      this.logger.log(`📧 MailService initialized for ${isGmail ? 'Gmail Service' : host + ':' + port} (IPv4 optimized)`);
    } else {
      this.logger.warn(
        `⚠️ SMTP credentials (SMTP_HOST, SMTP_USER, SMTP_PASS) not fully set in .env. Emails will be simulated in logs.`,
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

    if (!this.transporter) {
      this.logger.log(`[SIMULATED MAIL] Confirmation email would be sent to: ${toEmail} for submission ID: ${submissionId}`);
      return true;
    }

    try {
      const info = await this.transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject,
        html: htmlContent,
      });
      this.logger.log(`✅ Email confirmation sent successfully to ${toEmail} (MessageID: ${info.messageId})`);
      return true;
    } catch (error) {
      this.logger.error(`❌ Failed to send email to ${toEmail}: ${error.message}`, error.stack);
      return false;
    }
  }
}
