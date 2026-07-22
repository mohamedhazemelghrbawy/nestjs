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
  UseInterceptors,
} from '@nestjs/common';
import { CategoryService } from './category.service.js';
import { Prop } from '@nestjs/mongoose';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from '../../common/utils/multer.utils.js';
import { Auth } from '../../common/decorators/auth.decorator.js';
import { RoleEnum } from '../../common/enum/user.enum.js';
import { TokenEnum } from '../../common/enum/token.enum.js';

import type { HUserDocument } from '../../DB/models/user.model.js';
import { User } from '../../common/decorators/user.decorator.js';
import { CreateCategoryDto, QueryDto } from './category.dto.js';
import { Types } from 'mongoose';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post('/create-category')
  @UseInterceptors(FileInterceptor('attachment', multerCloud()))
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  createCategory(
    @Body() body: CreateCategoryDto,
    @UploadedFile() file: Express.Multer.File,
    @User() user: HUserDocument,
  ) {
    return this.categoryService.createCategory(body, file, user);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('attachment', multerCloud()))
  updateProduct(
    @Param('id') id: Types.ObjectId,
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File,
    @User() user: HUserDocument,
  ) {
    return this.categoryService.updateCategory(id, body, file, user);
  }
  @Get()
  getAllCategorys(@Query() query: QueryDto) {
    return this.categoryService.getAllCategories(query);
  }

  @Get(':id')
  getCategory(@Param('id') id: Types.ObjectId) {
    return this.categoryService.getCategory(id);
  }

  @Patch('/soft-delete/:id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  softDeleteCategory(
    @Param('id') id: Types.ObjectId,
    @User() user: HUserDocument,
  ) {
    return this.categoryService.softDeleteCategory(id, user);
  }

  @Delete(':id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  hardDeleteCategory(
    @Param('id') id: Types.ObjectId,
    @User() user: HUserDocument,
  ) {
    return this.categoryService.hardDeleteCategory(id, user);
  }
}
