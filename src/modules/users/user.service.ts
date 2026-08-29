import {
  BadRequestException,
  ConflictException,
  Injectable,
  Next,
} from '@nestjs/common';

import UserRepository from '../../DB/models/repository/user.repository';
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
// import { generateOTP, sendEmail } from '../../common/utils/email/send.email.js';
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
import { compareSync } from 'bcrypt';
import { SendEmail } from '../../common/utils/email/send.email.js';
import { Types } from 'mongoose';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly redisService: RedisService,
    private readonly tokenService: TokenService,
    private readonly s3Service: S3Service,
    private readonly resendOtp: ResendOtp,
    private readonly sendEmail: SendEmail,
  ) {}

  async getUsers() {
    return this.userRepository.find({ filter: {} });
  }

  async signUp(body: CreatUserDto) {
    const { age, email, userName, password, phone, cPassword } = body;
    const emailExist = await this.userRepository.findOne({
      filter: { email },
    });

    if (emailExist) {
      throw new ConflictException('email already exist');
    }

    const type = 'signupOtp';
    await this.redisService.setValue({
      key: this.redisService.max_otp_key({ email, type }),
      value: 1,
      ttl: 60 * 30,
    });

    const otp = await this.sendEmail.generateOTP();
    eventEmitter.emit(emailEnum.confirmEmail, async () => {
      await this.sendEmail.sendEmail({
        to: email,
        subject: 'email confirmation',
        html: emailTemplate(userName, otp, 'Welcome to E_Commerce app'),
      });
      await this.redisService.setValue({
        key: this.redisService.otp_key({ email, type }),
        value: Hash({ plainText: `${otp}` }),
        ttl: 60 * 10,
      });
      // await this._redisService.setValue({ key: this._redisService.otp_key({ email, subject: EmailEnum.confir
      // await this._redisService.setValue({ key: this._redisService.max_otp_key(email), value: "1", ttl: 60 *
    });
    let hash = Hash({ plainText: password });
    const user = await this.userRepository.create({
      age,
      email,
      userName,
      password: hash,
      phone: encrypt(phone),
    });
    // const hash = Hash({ plainText: password });

    console.log(password);
    console.log(hash);
    console.log(compareSync(password, hash));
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
    const isMatch = await Compare({
      plainText: password,
      cipherText: user.password,
    });

    console.log(isMatch);
    if (!isMatch) {
      if (blockedTime > 0) {
        throw new BadRequestException(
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

        throw new BadRequestException(
          'you have executed the maximum number of tries',
        );
      }

      await this.redisService.setValue({
        key: this.redisService.max_password_key({ email }),
        value: maxPass + 1,
        ttl: 60 * 5,
      });

      throw new BadRequestException('Invalid password');
    }

    const jwtid = randomUUID();
    console.log(typeof jwtid);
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
        type: 'signupOtp',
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
    console.log(typeof otp, otp);
    console.log(typeof otpExist, otpExist);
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

  async getUserById(id: Types.ObjectId) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user id');
    }

    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return user;
  }

  async logout(query: any, user: HUserDocument, decoded) {
    try {
      const { flag } = query;

      if (flag === 'all') {
        user.changeCredential = new Date();
        await user.save();

        const pattern = `revoked::${user._id}::*`;
        const userKeys = await this.redisService.keys(pattern);

        if (userKeys.length) {
          await this.userRepository.deleteMany(userKeys);
        }
      } else {
        const ttl = decoded.exp - Math.floor(Date.now() / 1000);
        if (ttl <= 0) {
          // return next(new Error(''));
          throw new BadRequestException('Token already expired');
        }

        await this.redisService.setValue({
          key: this.redisService.revoked_key({
            userId: user._id,
            jti: decoded.jti,
          }),
          value: decoded.jti,
          ttl,
        });
      }
      return { message: 'Logged out successfully' };
    } catch (error) {
      throw new BadRequestException(`Error in logout ${error}`);
    }
  }
}
