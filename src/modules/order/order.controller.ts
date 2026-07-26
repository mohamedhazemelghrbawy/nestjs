import { Body, Controller, Param, Post, UseInterceptors } from '@nestjs/common';
import { Auth } from '../../common/decorators/auth.decorator.js';
import { RoleEnum } from '../../common/enum/user.enum.js';
import { TokenEnum } from '../../common/enum/token.enum.js';

import type { HUserDocument } from '../../DB/models/user.model.js';
import { User } from '../../common/decorators/user.decorator.js';

import { OrderService } from './order.service.js';
import { CreateOrderDto } from './order.dto.js';
import { Types } from 'mongoose';

@Controller('order')
export class orderController {
  constructor(private readonly orderService: OrderService) {}

  @Post('/create-order')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  createOrder(@Body() body: CreateOrderDto, @User() user: HUserDocument) {
    return this.orderService.createOrder(body, user);
  }

  @Post('/stripe/:id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  stripePayment(@Param('id') id: Types.ObjectId, @User() user: HUserDocument) {
    return this.orderService.stripePayment(id, user);
  }

  @Post('/refund/:id')
  @Auth({
    token_type: TokenEnum.access_token,
    access_roles: [RoleEnum.user],
  })
  refundOrder(@Param('id') id: Types.ObjectId, @User() user: HUserDocument) {
    return this.orderService.refundOrder(id, user);
  }

  @Post('/webhook')
  webhook(@Body() body: any) {
    return this.orderService.webhook(body);
  }
}
