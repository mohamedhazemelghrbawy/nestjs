import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { UserController } from './user.controller';
import { UserService } from './user.service';

import UserRepository from '../../DB/models/repository/user.repository';
import { User, UserModel, UserSchema } from '../../DB/models/user.model';
import { createClient } from 'redis';
import RedisService from '../../common/service/redis.service.js';
import { RedisModule } from '../../common/redis/redis.module.js';
import TokenService from '../../common/service/token.service.js';
import { JwtService } from '@nestjs/jwt';
import { S3Service } from '../../common/service/s3.service.js';
import { ResendOtp } from '../../common/utils/email/otp.resend.js';
import { SendEmail } from '../../common/utils/email/send.email.js';
// import { authentication } from '../../common/middleware/authentication.middleware.js';

@Module({
  imports: [UserModel, RedisModule],
  controllers: [UserController],
  providers: [
    UserService,
    UserRepository,
    RedisService,
    TokenService,
    JwtService,
    S3Service,
    ResendOtp,
    SendEmail,
  ],
  exports: [],
})
export class userModule {}
//  implements NestModule {
//   configure(consumer: MiddlewareConsumer) {
//     consumer.apply(authentication).forRoutes('users/signUp');
//   }
// }
