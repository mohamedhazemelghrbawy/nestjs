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
import { FileInterceptor } from '@nestjs/platform-express';
import { Types } from 'mongoose';
import { multerCloud } from '../../common/utils/multer.utils.js';
import { Auth } from '../../common/decorators/auth.decorator.js';
import { User } from '../../common/decorators/user.decorator.js';

import { RoleEnum } from '../../common/enum/user.enum.js';
import { TokenEnum } from '../../common/enum/token.enum.js';
import { SubCategoryService } from './subCategory.service.js';
import {
  CreateSubCategoryDto,
  IdDto,
  QueryDto,
  UpdateSubCategoryDto,
} from './subCategory.dto.js';
import { type HUserDocument } from '../../DB/models/user.model.js';

@Controller('sub-category')
export class SubCategoryController {
  constructor(private readonly subCategoryService: SubCategoryService) {}

  @Post()
  @UseInterceptors(FileInterceptor('image', multerCloud()))
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  createSubCategory(
    @Body() body: CreateSubCategoryDto,
    @UploadedFile() file: Express.Multer.File,
    @User() user: HUserDocument,
  ) {
    return this.subCategoryService.createSubCategory(body, file, user);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('image', multerCloud()))
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  updateSubCategory(
    @Param() { id }: IdDto,
    @Body() body: CreateSubCategoryDto,
    @UploadedFile() file: Express.Multer.File,
    @User() user: HUserDocument,
  ) {
    return this.subCategoryService.updateSubCategory(id, body, file, user);
  }

  @Patch('soft-delete/:id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  softDeleteSubCategory(@Param() { id }: IdDto, @User() user: HUserDocument) {
    return this.subCategoryService.softDeleteSubCategory(id, user);
  }

  @Delete(':id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  hardDeleteSubCategory(@Param() { id }: IdDto, @User() user: HUserDocument) {
    return this.subCategoryService.hardDeleteSubCategory(id, user);
  }

  @Get()
  getAllSubCategories(@Query() query: QueryDto) {
    return this.subCategoryService.getAllSubCategories(query);
  }

  @Get(':id')
  getSubCategory(@Param() { id }: IdDto) {
    return this.subCategoryService.getSubCategory(id);
  }
}
