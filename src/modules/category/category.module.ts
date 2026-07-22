import { Module } from '@nestjs/common';
import { CategoryController } from './category.controller';

import RedisService from '../../common/service/redis.service.js';
import TokenService from '../../common/service/token.service.js';
import { JwtService } from '@nestjs/jwt';
import { S3Service } from '../../common/service/s3.service.js';
import { UserModel } from '../../DB/models/user.model.js';
import UserRepository from '../../DB/models/repository/user.repository.js';
import { CategoryModel } from '../../DB/models/category.model.js';
import CategoryRepository from '../../DB/models/repository/category.repository.js';
import { CategoryService } from './category.service.js';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import { BrandModel } from '../../DB/models/brand.model.js';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import { ProductModel } from '../../DB/models/product.model.js';

@Module({
  imports: [UserModel, CategoryModel, BrandModel, ProductModel],
  controllers: [CategoryController],
  providers: [
    CategoryService,
    RedisService,
    TokenService,
    JwtService,
    S3Service,
    UserRepository,
    CategoryRepository,
    BrandRepository,
    ProductRepository,
  ],
})
export class CategoryModule {}
