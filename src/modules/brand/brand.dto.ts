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

export class CreateBrandDto {
  @Length(3, 50, { message: 'name is too short' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @Length(3, 50, { message: 'name is too short' })
  @IsNotEmpty()
  @IsString()
  slogan: string;
}

@AtLeastOne(['name', 'slogan'])
export class UpdateBrandDto extends PartialType(CreateBrandDto) {}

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
