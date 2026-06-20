import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';

import UserRepository from '../../DB/repository/user.repository';
import { CreatUserDto, SignInDto } from './dto/createUser.dto.js';
import { Compare, Hash } from '../../common/utils/security/hash.security.js';
import { encrypt } from '../../common/utils/security/encrypt.security.js';
import { generateOTP, sendEmail } from '../../common/utils/email/send.email.js';
import { emailTemplate } from '../../common/utils/email/email.template.js';
import { eventEmitter } from '../../common/utils/email/email.event.js';
import { emailEnum } from '../../common/enum/user.enum.js';
import RedisService from '../../common/service/redis.service.js';
import { randomUUID } from 'crypto';
import TokenService from '../../common/service/token.service.js';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly redisService: RedisService,
    private readonly tokenService: TokenService,
  ) {}

  async getUsers() {
    return this.userRepository.find({ filter: {} });
  }

  async signUp(body: CreatUserDto) {
    const { age, email, userName, password, phone, cPassword } = body;
    const emailExist = await this.userRepository.findOne({
      filter: { email },
    });
    const type = 'signupOtp';
    await this.redisService.setValue({
      key: this.redisService.max_otp_key({ email, type }),
      value: 1,
      ttl: 60 * 30,
    });

    if (emailExist) {
      throw new ConflictException('email already exist');
    }

    const otp = await generateOTP();
    eventEmitter.emit(emailEnum.confirmEmail, async () => {
      await sendEmail({
        to: email,
        subject: 'email confirmation',
        html: emailTemplate(userName, otp, 'Welcome to social media app'),
      });
      await this.redisService.setValue({
        key: this.redisService.otp_key({ email, type }),
        value: otp,
        ttl: 60 * 10,
      });
      // await this._redisService.setValue({ key: this._redisService.otp_key({ email, subject: EmailEnum.confir
      // await this._redisService.setValue({ key: this._redisService.max_otp_key(email), value: "1", ttl: 60 *
    });
    const user = await this.userRepository.create({
      age,
      email,
      userName,
      password: Hash({ plainText: password }),
      phone: encrypt(phone),
    });
    return user;
  }

  async signIn(body: SignInDto) {
    let { email, password } = body;

    const user = await this.userRepository.findOne({ filter: { email } });

    if (!user) {
      throw new BadRequestException('Email is not exist');
    }

    const blockedTime = await this.redisService.ttlTimer(
      this.redisService.block_password_key({ email }),
    );
    if (!(await Compare({ plainText: password, cipherText: user.password }))) {
      if (blockedTime > 0) {
        throw new Error(
          `you have executed the maximum number of tries , please try again after ${blockedTime} seconds`,
        );
      }
      let maxPass =
        Number(
          await this.redisService.get(
            this.redisService.max_password_key({ email }),
          ),
        ) || 0;

      if (maxPass >= 5) {
        await this.redisService.setValue({
          key: this.redisService.block_password_key({ email }),
          value: 1,
          ttl: 60 * 5,
        });

        throw new Error('you have executed the maximum number of tries');
      }

      await this.redisService.setValue({
        key: this.redisService.max_password_key({ email }),
        value: maxPass + 1,
        ttl: 60 * 5,
      });

      throw new BadRequestException('Invalid password');
    }

    const jwtid = randomUUID();

    const access_token = await this.tokenService.generateToken({
      payload: { id: user._id, email: user.email },
      //
      options: {
        secret: process.env.SECRET_KEY!,
        expiresIn: 60 * 20,
        jwtid,
      },
    });

    const refresh_token = await this.tokenService.generateToken({
      payload: { id: user._id, email: user.email },
      //
      options: {
        secret: process.env.REFRESH_SECRET_KEY!,
        expiresIn: '1y',
        jwtid,
      },
    });
    return {
      access_token,
      refresh_token,
    };
  }
}
