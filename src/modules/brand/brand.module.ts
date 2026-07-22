import { Module } from '@nestjs/common';
import { BrandController } from './brand.controller';
import { BrandService } from './brand.service';
import RedisService from '../../common/service/redis.service.js';
import TokenService from '../../common/service/token.service.js';
import { JwtService } from '@nestjs/jwt';
import { S3Service } from '../../common/service/s3.service.js';
import { UserModel } from '../../DB/models/user.model.js';
import UserRepository from '../../DB/models/repository/user.repository.js';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import { BrandModel } from '../../DB/models/brand.model.js';

@Module({
  imports: [UserModel, BrandModel],
  controllers: [BrandController],
  providers: [
    BrandService,
    RedisService,
    TokenService,
    JwtService,
    S3Service,
    UserRepository,
    BrandRepository,
  ],
})
export class BrandModule {}
