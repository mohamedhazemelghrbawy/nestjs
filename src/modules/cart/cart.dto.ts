import { PartialType } from '@nestjs/mapped-types';
import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  Min,
  Validate,
} from 'class-validator';
import { AtLeastOne } from '../../common/decorators/brand.decorator.js';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';

export class CreateCartDto {
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsMongoId()
  productId: Types.ObjectId;
}

export class UpdateQuantityDto {
  @IsMongoId()
  productId: Types.ObjectId;

  @IsNumber()
  @Min(1)
  quantity: number;
}

export class ApplyCouponDto {
  @IsString()
  code: string;
}
