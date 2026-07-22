import { Module } from '@nestjs/common';

import RedisService from '../../common/service/redis.service.js';
import TokenService from '../../common/service/token.service.js';
import { JwtService } from '@nestjs/jwt';
import { S3Service } from '../../common/service/s3.service.js';
import { UserModel } from '../../DB/models/user.model.js';
import UserRepository from '../../DB/models/repository/user.repository.js';
import { CategoryModel } from '../../DB/models/category.model.js';
import CategoryRepository from '../../DB/models/repository/category.repository.js';
import { CategoryService } from '../category/category.service.js';
import { SubCategoryService } from './subCategory.service.js';
import SubCategoryRepository from '../../DB/models/repository/subCategory.repository.js';
import { SubCategoryModel } from '../../DB/models/subCategory.model.js';
import { CategoryController } from '../category/category.controller.js';
import { SubCategoryController } from './subCategory.controller.js';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import { ProductModel } from '../../DB/models/product.model.js';
// import { CategoryService } from './category.service.js';

@Module({
  imports: [UserModel, CategoryModel, SubCategoryModel, ProductModel],
  controllers: [SubCategoryController],
  providers: [
    SubCategoryService,
    RedisService,
    TokenService,
    JwtService,
    S3Service,
    UserRepository,
    SubCategoryRepository,
    CategoryRepository,
    ProductRepository,
  ],
})
export class SubCategoryModule {}
