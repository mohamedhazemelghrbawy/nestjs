import { PartialType } from '@nestjs/mapped-types';
import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  Validate,
} from 'class-validator';
import { AtLeastOne } from '../../common/decorators/brand.decorator.js';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';
import { ValidateIds } from '../../common/decorators/category.decorator.js';

export class CreateCategoryDto {
  @Length(3, 50, { message: 'name is too short' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @Validate(ValidateIds)
  brands: Types.ObjectId[];
  // @Length(3, 50, { message: 'name is too short' })
  // @IsNotEmpty()
  // @IsString()
  // slogan: string;
}

@AtLeastOne(['name', 'slogan'])
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

export class IdDto {
  @IsNotEmpty()
  @IsMongoId()
  id: Types.ObjectId;
}

export class QueryDto {
  @IsNotEmpty()
  @IsNumber()
  @IsOptional()
  @IsPositive()
  @Type(() => Number)
  page?: number;

  @IsNotEmpty()
  @IsNumber()
  @IsOptional()
  @IsPositive()
  @Type(() => Number)
  limit?: number;

  @IsString()
  search: string;
}
