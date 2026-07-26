import { PartialType } from '@nestjs/mapped-types';
import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  Max,
  Min,
  Validate,
} from 'class-validator';
import { AtLeastOne } from '../../common/decorators/brand.decorator.js';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';
// import { ValidateIds } from '../../common/decorators/product.decorator.js';

export class CreateProductDto {
  @Length(3, 50, { message: 'name is too short' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @Length(3, 50, { message: 'description is too short' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNotEmpty()
  @IsMongoId()
  brandId: Types.ObjectId;

  @IsNotEmpty()
  @IsMongoId()
  categoryId: Types.ObjectId;

  @IsNotEmpty()
  @IsMongoId()
  subCategoryId: Types.ObjectId;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  price: number;

  @IsNotEmpty()
  @IsNumber()
  @IsOptional()
  @IsPositive()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  discount: number;

  @IsNotEmpty()
  @IsNumber()
  @IsOptional()
  @IsPositive()
  @Type(() => Number)
  stock: number;
}
export class UpdateProductDto extends CreateProductDto {}

export class UpdateStockDto {
  @IsNumber()
  @Min(1)
  quantity: number;
}
