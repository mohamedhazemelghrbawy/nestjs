import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';

import RedisService from '../../common/service/redis.service.js';
import TokenService from '../../common/service/token.service.js';
import { JwtService } from '@nestjs/jwt';
import { S3Service } from '../../common/service/s3.service.js';
import { UserModel } from '../../DB/models/user.model.js';
import UserRepository from '../../DB/repository/user.repository.js';
import { ProductModel } from '../../DB/models/product.model.js';
import ProductRepository from '../../DB/repository/product.repository.js';
import { ProductService } from './product.service.js';
import { CategoryModel } from '../../DB/models/category.model.js';
import CategoryRepository from '../../DB/repository/category.repository.js';

@Module({
  imports: [UserModel, ProductModel, CategoryModel],
  controllers: [ProductController],
  providers: [
    ProductService,
    RedisService,
    TokenService,
    JwtService,
    S3Service,
    UserRepository,
    CategoryRepository,
    ProductRepository,
  ],
})
export class ProductModule {}
