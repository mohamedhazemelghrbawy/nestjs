import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';

import RedisService from '../../common/service/redis.service.js';
import TokenService from '../../common/service/token.service.js';
import { JwtService } from '@nestjs/jwt';
import { S3Service } from '../../common/service/s3.service.js';
import { UserModel } from '../../DB/models/user.model.js';
import UserRepository from '../../DB/models/repository/user.repository.js';
import { ProductModel } from '../../DB/models/product.model.js';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import { ProductService } from './product.service.js';
import { CategoryModel } from '../../DB/models/category.model.js';
import CategoryRepository from '../../DB/models/repository/category.repository.js';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import { BrandModel } from '../../DB/models/brand.model.js';
import SubCategoryRepository from '../../DB/models/repository/subCategory.repository.js';
import { SubCategoryModel } from '../../DB/models/subCategory.model.js';

@Module({
  imports: [
    UserModel,
    ProductModel,
    CategoryModel,
    BrandModel,
    SubCategoryModel,
  ],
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
    BrandRepository,
    SubCategoryRepository,
  ],
})
export class ProductModule {}
