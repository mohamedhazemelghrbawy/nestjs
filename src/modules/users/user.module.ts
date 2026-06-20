import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { UserController } from './user.controller';
import { UserService } from './user.service';

import UserRepository from '../../DB/repository/user.repository';
import { User, UserModel, UserSchema } from '../../DB/models/user.model';
import { createClient } from 'redis';
import RedisService from '../../common/service/redis.service.js';
import { RedisModule } from '../../common/redis/redis.module.js';
import TokenService from '../../common/service/token.service.js';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [UserModel, RedisModule],
  controllers: [UserController],
  providers: [
    UserService,
    UserRepository,
    RedisService,
    TokenService,
    JwtService,
  ],
  exports: [],
})
export class userModule {}
