import { PartialType } from '@nestjs/mapped-types';
import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
} from 'class-validator';
import { AtLeastOne } from '../../common/decorators/brand.decorator.js';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';

export class CreateSubCategoryDto {
  @Length(3, 50, { message: 'name is too short' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsMongoId()
  categoryId: Types.ObjectId;

  // @Length(3, 50, { message: 'slogan is too short' })
  // @IsNotEmpty()
  // @IsString()
  // slogan: string;
}

@AtLeastOne(['name', 'categoryId', 'slogan'])
export class UpdateSubCategoryDto extends PartialType(CreateSubCategoryDto) {}

export class IdDto {
  @IsNotEmpty()
  @IsMongoId()
  id: Types.ObjectId;
}

export class QueryDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  page?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;
}
