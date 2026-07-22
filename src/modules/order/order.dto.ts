import { PartialType } from '@nestjs/mapped-types';
import {
  IsEnum,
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
import { PaymentMethod } from '../../common/enum/order.enum.js';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsOptional()
  @IsString()
  couponCode: string;

  @IsEnum(PaymentMethod)
  @IsNotEmpty()
  paymentMethod: PaymentMethod;
}
