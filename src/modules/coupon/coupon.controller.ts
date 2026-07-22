import { Body, Controller, Post, UseInterceptors } from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from '../../common/utils/multer.utils.js';
import { Auth } from '../../common/decorators/auth.decorator.js';
import { RoleEnum } from '../../common/enum/user.enum.js';
import { TokenEnum } from '../../common/enum/token.enum.js';

import type { HUserDocument } from '../../DB/models/user.model.js';
import { User } from '../../common/decorators/user.decorator.js';
import { Types } from 'mongoose';
import { CartService } from '../cart/cart.service.js';
import { CouponService } from './coupon.service.js';
import { CreateCouponDto } from './coupon.dto.js';

@Controller('coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @Post('/create-coupon')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  createCoupont(@Body() body: CreateCouponDto, @User() user: HUserDocument) {
    return this.couponService.createCoupon(body, user);
  }
}
