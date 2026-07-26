import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ProductService } from './product.service.js';
import { Prop } from '@nestjs/mongoose';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import {
  FileFieldsInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';
import { multerCloud } from '../../common/utils/multer.utils.js';
import { Auth } from '../../common/decorators/auth.decorator.js';
import { RoleEnum } from '../../common/enum/user.enum.js';
import { TokenEnum } from '../../common/enum/token.enum.js';

import type { HUserDocument } from '../../DB/models/user.model.js';
import { User } from '../../common/decorators/user.decorator.js';
import {
  CreateProductDto,
  UpdateProductDto,
  UpdateStockDto,
} from './product.dto.js';
import { Types } from 'mongoose';
import { QueryDto } from '../brand/brand.dto.js';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('/create-Product')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'mainImage', maxCount: 1 },
        { name: 'subImages', maxCount: 5 },
      ],
      multerCloud(),
    ),
  )
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  createProduct(
    @Body() body: CreateProductDto,
    @UploadedFiles()
    files: {
      mainImage: Express.Multer.File[];
      subImages: Express.Multer.File[];
    },
    @User() user: HUserDocument,
  ) {
    return this.productService.createProduct(body, files, user);
  }

  //==============

  @Patch(':id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'mainImage', maxCount: 4 },
        { name: 'subImages', maxCount: 1 },
      ],
      multerCloud(),
    ),
  )
  updateProduct(
    @Param('id') id: Types.ObjectId,
    @Body() body: UpdateProductDto,

    @UploadedFiles()
    files: {
      mainImage: Express.Multer.File[];
      subImages: Express.Multer.File[];
    },

    @User() user: HUserDocument,
  ) {
    return this.productService.updateProduct(id, body, files, user);
  }

  //======================

  @Patch(':id/stock')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  addStock(
    @Param('id') id: Types.ObjectId,
    @Body() body: UpdateStockDto,
    @User() user: HUserDocument,
  ) {
    return this.productService.addStock(id, body, user);
  }

  //========================

  @Patch('whishList/:id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  addToWhishList(@Param('id') id: Types.ObjectId, @User() user: HUserDocument) {
    return this.productService.addToWhishList(user, id);
  }

  //===============

  @Get()
  getAllProducts(@Query() query: QueryDto) {
    return this.productService.getAllProducts(query);
  }

  //==============

  @Get(':id')
  getProduct(@Param('id') id: Types.ObjectId) {
    return this.productService.getProduct(id);
  }

  //==============

  @Get(':id/related')
  getRelatedProduct(@Param('id') id: Types.ObjectId, @Query() query: QueryDto) {
    return this.productService.getRelatedProducts(id, query);
  }

  //==============

  @Get('/brand/:brandId')
  getProductsByBrand(
    @Param('brandId') brandId: Types.ObjectId,
    @Query() query: QueryDto,
  ) {
    return this.productService.getProductsByBrand(brandId, query);
  }

  //==============

  @Get('/category/:categoryId')
  getProductsByCategory(
    @Param('categoryId') categoryId: Types.ObjectId,
    @Query() query: QueryDto,
  ) {
    return this.productService.getProductsByCategory(categoryId, query);
  }

  //==============

  @Get('/subcategory/:subCategoryId')
  getProductsBySubCategory(
    @Param('subCategoryId') subCategoryId: Types.ObjectId,
    @Query() query: QueryDto,
  ) {
    return this.productService.getProductsBySubCategory(subCategoryId, query);
  }

  //==============

  @Patch('/soft-delete/:id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  softDeleteProduct(
    @Param('id') id: Types.ObjectId,
    @User() user: HUserDocument,
  ) {
    return this.productService.softDeleteProduct(id, user);
  }

  //==============

  @Patch(':id/toggle-status')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  toggleProduct(@Param('id') id: Types.ObjectId, @User() user: HUserDocument) {
    return this.productService.toggleProduct(id, user);
  }

  //============================

  @Delete(':id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  hardDeleteProduct(
    @Param('id') id: Types.ObjectId,
    @User() user: HUserDocument,
  ) {
    return this.productService.hardDeleteProduct(id, user);
  }
}
