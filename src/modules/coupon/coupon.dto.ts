import { PartialType } from '@nestjs/mapped-types';
import {
  IsDate,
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
import { CouponValidator } from '../../common/decorators/coupon.decorator.js';

export class CreateCouponDto {
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  @Min(1)
  amount: number;

  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  code: string;

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  @Validate(CouponValidator)
  fromDate: Date;

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  @Validate(CouponValidator)
  toDate: Date;
}
