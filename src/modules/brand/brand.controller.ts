import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { BrandService } from './brand.service.js';
import { Prop } from '@nestjs/mongoose';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from '../../common/utils/multer.utils.js';
import { Auth } from '../../common/decorators/auth.decorator.js';
import { RoleEnum } from '../../common/enum/user.enum.js';
import { TokenEnum } from '../../common/enum/token.enum.js';
import {
  CreateBrandDto,
  IdDto,
  QueryDto,
  UpdateBrandDto,
} from './brand.dto.js';
import type { HUserDocument } from '../../DB/models/user.model.js';
import { User } from '../../common/decorators/user.decorator.js';

@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Post('/create-brand')
  @UseInterceptors(FileInterceptor('attachment', multerCloud()))
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  createBrand(
    @Body() body: CreateBrandDto,
    @UploadedFile() file: Express.Multer.File,
    @User() user: HUserDocument,
  ) {
    return this.brandService.createBrand(body, file, user);
  }

  @Patch(':id')
  updateBrand(
    @Param() params: IdDto,
    @Body() body: UpdateBrandDto,
    @User() user: HUserDocument,
  ) {
    return this.brandService.updateBrand(params, body, user);
  }

  @Get()
  getAllBrands(@Query() query: QueryDto) {
    return this.brandService.getAllBrands(query);
  }
}
