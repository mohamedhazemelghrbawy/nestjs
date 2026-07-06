import { Injectable } from '@nestjs/common';
import RedisService from '../../service/redis.service.js';
// import { generateOTP, sendEmail } from './send.email.js';
import { Hash } from '../security/hash.security.js';
import { emailTemplate } from './email.template.js';
import { SendEmail } from './send.email.js';

@Injectable()
export class ResendOtp {
  constructor(
    private readonly redisService: RedisService,
    private readonly SendEmail: SendEmail,
  ) {}

  async sendOtp({
    email,
    userName,
    message,
    type,
  }: {
    email: string;
    userName: string;
    message: string;
    type: string;
  }) {
    const isBlocked = await this.redisService.ttlTimer(
      this.redisService.block_otp_key({ email, type }),
    );
    if (isBlocked > 0) {
      throw new Error(
        `you have executed the maximum number of tries , please try again after ${isBlocked} seconds `,
      );
    }

    const ttl = await this.redisService.ttlTimer(
      this.redisService.otp_key({ email, type }),
    );
    if (ttl > 0) {
      throw new Error(`you can resend otp after ${ttl} seconds`);
    }

    let maxOtp =
      (await this.redisService.get(
        this.redisService.max_otp_key({ email, type }),
      )) || 0;

    if (maxOtp == 1) {
      await this.redisService.setValue({
        key: this.redisService.max_otp_key({ email, type }),
        value: maxOtp,
        ttl: 60 * 5,
      });
    }

    if (maxOtp >= 3) {
      await this.redisService.setValue({
        key: this.redisService.block_otp_key({ email, type }),
        value: 1,
        ttl: 60 * 5,
      });

      throw new Error('you have executed the maximum number of tries');
    }

    const otp = await this.SendEmail.generateOTP();

    // eventEmitter.emit("confirmEmail", async () => {
    await this.SendEmail.sendEmail({
      to: email,
      subject: 'Welcome to Sara7a App',
      html: emailTemplate(userName, otp, message),
    });
    await this.redisService.setValue({
      key: this.redisService.otp_key({ email, type }),
      value: Hash({ plainText: `${otp}` }),
      ttl: 60,
    });

    await this.redisService.incr(
      this.redisService.max_otp_key({ email, type }),
    );
    return otp;
  }
}
