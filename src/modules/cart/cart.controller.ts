import { Body, Controller, Post, UseInterceptors } from '@nestjs/common';
import { CartService } from './cart.service.js';

import { FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from '../../common/utils/multer.utils.js';
import { Auth } from '../../common/decorators/auth.decorator.js';
import { RoleEnum } from '../../common/enum/user.enum.js';
import { TokenEnum } from '../../common/enum/token.enum.js';

import type { HUserDocument } from '../../DB/models/user.model.js';
import { User } from '../../common/decorators/user.decorator.js';
import { CreateCartDto } from './cart.dto.js';
import { Types } from 'mongoose';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('/create-cart')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  createCart(@Body() body: CreateCartDto, @User() user: HUserDocument) {
    return this.cartService.createCart(body, user);
  }
}
