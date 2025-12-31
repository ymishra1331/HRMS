import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  async sendResetPasswordEmail(to: string, resetUrl: string) {
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Support" <no-reply@yourapp.com>',
      to,
      subject: 'Reset your password',
      html: `
        <p>You requested a password reset.</p>
        <p>Click the link below (valid for 30 minutes):</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>If you did not request this, ignore this email.</p>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Reset password email sent to ${to}`);
    } catch (error) {
      this.logger.error('Error sending reset password email', error);
    }
  }

  async sendNotificationEmail(
    to: string,
    title: string,
    message: string,
    type: string,
  ) {
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"HRMS" <no-reply@yourapp.com>',
      to,
      subject: `📢 ${title}`,
      html: `
        <h2>${title}</h2>
        <p>${message}</p>
        <p><strong>Type:</strong> ${type}</p>
        <hr />
        <small>This is an automated HRMS notification.</small>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Notification email sent to ${to}`);
    } catch (error) {
      this.logger.error('Error sending notification email', error);
    }
  }
}
