import nodemailer from 'nodemailer';
import fs from 'node:fs';
import { emailTemplate } from './email.template.js';

import Mail from 'nodemailer/lib/mailer/index';
import { Injectable } from '@nestjs/common';
// import nodemailer from "nodemailer";
// import { EMAIL, PASSWORD } from "../../../../config/config.service.js";

@Injectable()
export class SendEmail {
  async sendEmail(mailOptions: Mail.Options) {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      tls: {
        rejectUnauthorized: false,
      },
      auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"Mohamed" <${process.env.EMAIL}>`,
      ...mailOptions,
    });

    console.log('Message sent:', info.messageId);
  }
  async generateOTP() {
    return Math.floor(Math.random() * 900000 + 100000);
  }
}
