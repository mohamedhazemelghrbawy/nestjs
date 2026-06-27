import {
  BadRequestException,
  ConflictException,
  Injectable,
  Next,
} from '@nestjs/common';

import UserRepository from '../../DB/repository/user.repository';
import {
  ConfirmEmailDto,
  CreatUserDto,
  ForgePasswordDto,
  ResendOtpDto,
  SendForgetOtpDto,
  SignInDto,
  UpdatePasswordDto,
} from './dto/createUser.dto.js';
import { Compare, Hash } from '../../common/utils/security/hash.security.js';
import { encrypt } from '../../common/utils/security/encrypt.security.js';
import { generateOTP, sendEmail } from '../../common/utils/email/send.email.js';
import { emailTemplate } from '../../common/utils/email/email.template.js';
import { eventEmitter } from '../../common/utils/email/email.event.js';
import { emailEnum, ProviderEnum } from '../../common/enum/user.enum.js';
import RedisService from '../../common/service/redis.service.js';
import { randomUUID } from 'crypto';
import TokenService from '../../common/service/token.service.js';
import { S3Service } from '../../common/service/s3.service.js';
import { ResendOtp } from '../../common/utils/email/otp.resend.js';
import { NextFunction } from 'express';
import { Request, Response } from 'express';
import { HUserDocument } from '../../DB/models/user.model.js';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly redisService: RedisService,
    private readonly tokenService: TokenService,
    private readonly s3Service: S3Service,
    private readonly resendOtp: ResendOtp,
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
    console.log(password);
    console.log(user.password);

    const blockedTime = await this.redisService.ttlTimer(
      this.redisService.block_password_key({ email }),
    );
    const isMatch = await Compare({
      plainText: password,
      cipherText: user.password,
    });

    console.log(isMatch);
    if (!isMatch) {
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
        secret: process.env.ACCESS_SECRET_KEY_USER!,
        expiresIn: 60 * 20,
        jwtid,
      },
    });

    const refresh_token = await this.tokenService.generateToken({
      payload: { id: user._id, email: user.email },
      //
      options: {
        secret: process.env.REFRESH_SECRET_KEY_USER!,
        expiresIn: '1y',
        jwtid,
      },
    });
    return {
      access_token,
      refresh_token,
    };
  }

  async uploadProfileImage(file: Express.Multer.File) {
    return this.s3Service.uploadFile({ file: file, path: 'users' });
  }

  async confirmedEmail(body: ConfirmEmailDto) {
    const { email, otp } = body;

    const otpExist = await this.redisService.get(
      this.redisService.otp_key({
        email,
        type: 'confirmedEmail',
      }),
    );

    if (!otpExist) {
      throw new BadRequestException('OTP expired or incorrect');
    }

    const user = await this.userRepository.findOne({
      filter: { email },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.confirmed) {
      throw new BadRequestException('Account already confirmed');
    }

    const isMatch = await Compare({
      plainText: otp,
      cipherText: otpExist,
    });

    if (!isMatch) {
      throw new BadRequestException('Invalid OTP');
    }

    await this.userRepository.findOneAndUpdate({
      filter: {
        email,
        confirmed: false,
        provider: ProviderEnum.system,
      },
      update: {
        confirmed: true,
      },
    });

    await this.redisService.deleteKey(
      this.redisService.otp_key({
        email,
        type: 'confirmedEmail',
      }),
    );

    return {
      message: 'Confirmed successfully',
    };
  }
  async resendConfirmOtp(body: ResendOtpDto) {
    const { email } = body;

    const user = await this.userRepository.findOne({
      filter: {
        email,
        provider: ProviderEnum.system,
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.confirmed) {
      throw new BadRequestException('Account already confirmed');
    }

    await this.resendOtp.sendOtp({
      email,
      userName: user.userName!,
      message: 'Welcome to social media app, your OTP is',
      type: 'confirmedEmail',
    });

    return {
      message: 'OTP resent successfully',
    };
  }

  updatePassword = async (body: UpdatePasswordDto, user: HUserDocument) => {
    let { oldPassword, newPassword } = body;

    if (
      !(await Compare({
        plainText: oldPassword,
        cipherText: user.password,
      }))
    ) {
      throw new Error('invalid old password');
    }
    const hash = Hash({ plainText: newPassword });
    user.password = hash;
    user.changeCredential = new Date();
    await user.save();
    return {
      message: 'Password updated successfully',
    };
  };

  sendForgetOtp = async (body: SendForgetOtpDto) => {
    const { email } = body;

    const user = await this.userRepository.findOne({
      filter: { email },
    });
    if (!user) throw new Error('User not found');
    const type = 'forgetPassword';
    await this.resendOtp.sendOtp({
      email,
      userName: user.userName!,
      message: 'to reset password is',
      type,
    });
    // await deleteKey(otp_key({ email, type }));
    // await deleteKey(max_otp_key({ email, type }));
    // await deleteKey(block_otp_key({ email, type }));
    return {
      message: 'OTP sent successfully',
    };
  };

  async forgetPassword(body: ForgePasswordDto) {
    const { email, otp, newPassword } = body;

    const type = 'forgetPassword';

    const storedOtpHash = await this.redisService.get(
      this.redisService.otp_key({ email, type }),
    );

    if (!storedOtpHash) {
      throw new BadRequestException('OTP expired or invalid');
    }

    const isMatch = await Compare({
      plainText: otp,
      cipherText: storedOtpHash,
    });

    if (!isMatch) {
      throw new BadRequestException('Invalid OTP');
    }

    const hash = Hash({ plainText: newPassword });

    const user = await this.userRepository.findOneAndUpdate({
      filter: { email },
      update: {
        password: hash,
        changeCredential: new Date(),
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    await this.redisService.deleteKey(
      this.redisService.otp_key({ email, type }),
    );

    await this.redisService.deleteKey(
      this.redisService.max_otp_key({ email, type }),
    );

    await this.redisService.deleteKey(
      this.redisService.block_otp_key({ email, type }),
    );

    return {
      message: 'Password reset successfully',
    };
  }

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { flag } = req.query;

      if (flag === 'all') {
        (req as any).user.changeCredential = new Date();
        await (req as any).user.save();

        const pattern = `revoked::${(req as any).user._id}::*`;
        const userKeys = await this.redisService.keys(pattern);

        if (userKeys.length) {
          await this.userRepository.deleteMany(userKeys);
        }
      } else {
        const ttl = (req as any).decoded.exp - Math.floor(Date.now() / 1000);
        if (ttl <= 0) {
          return next(new Error('Token already expired'));
        }

        await this.redisService.setValue({
          key: this.redisService.revoked_key({
            userId: (req as any).user._id,
            jti: (req as any).decoded.jti,
          }),
          value: (req as any).decoded.jti,
          ttl,
        });
      }
      return { res, message: 'Logged out successfully' };
    } catch (error) {
      throw new BadRequestException(`Error in logout ${error}`);
    }
  };
}
