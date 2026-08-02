import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CartService } from './cart.service.js';
import { Auth } from '../../common/decorators/auth.decorator.js';
import { RoleEnum } from '../../common/enum/user.enum.js';
import { TokenEnum } from '../../common/enum/token.enum.js';
import { User } from '../../common/decorators/user.decorator.js';
import type { HUserDocument } from '../../DB/models/user.model.js';
import { CreateCartDto, UpdateQuantityDto } from './cart.dto.js';
import { Types } from 'mongoose';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('create-cart')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  createCart(@Body() body: CreateCartDto, @User() user: HUserDocument) {
    return this.cartService.createCart(body, user);
  }

  //======================

  @Patch('quantity')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  updateProductQuantity(
    @Body() body: UpdateQuantityDto,
    @User() user: HUserDocument,
  ) {
    return this.cartService.updateProductQuantity(body, user);
  }

  //======================

  @Delete('product/:productId')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  removeProductFromCart(
    @Param('productId') productId: Types.ObjectId,
    @User() user: HUserDocument,
  ) {
    return this.cartService.removeProductFromCart(productId, user);
  }

  //======================

  @Get()
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  getMyCart(@User() user: HUserDocument) {
    return this.cartService.getMyCart(user);
  }

  //======================

  @Delete('clear')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  clearMyCart(@User() user: HUserDocument) {
    return this.cartService.clearMyCart(user);
  }

  //======================

  @Patch('apply-coupon/:couponName')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  applyCoupon(
    @Param('couponName') couponName: string,
    @User() user: HUserDocument,
  ) {
    return this.cartService.applyCoupon(couponName, user);
  }
}
