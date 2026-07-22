import { Module } from '@nestjs/common';
import RedisService from '../../common/service/redis.service.js';
import TokenService from '../../common/service/token.service.js';
import { JwtService } from '@nestjs/jwt';
import { UserModel } from '../../DB/models/user.model.js';
import UserRepository from '../../DB/models/repository/user.repository.js';
import { CartModel } from '../../DB/models/cart.model.js';
import { BrandModel } from '../../DB/models/brand.model.js';
import CartRepository from '../../DB/models/repository/cart.repository.js';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import { CartService } from '../cart/cart.service.js';
import OrderRepository from '../../DB/models/repository/order.repository.js';
import { orderController } from './order.controller.js';
import { OrderModel } from '../../DB/models/order.model.js';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import { ProductModel } from '../../DB/models/product.model.js';
import { OrderService } from './order.service.js';
import CouponRepository from '../../DB/models/repository/coupon.repository.js';
import { CouponModel } from '../../DB/models/coupon.model.js';
import { StripeService } from '../../common/service/stripe.service.js';

@Module({
  imports: [
    UserModel,
    CartModel,
    BrandModel,
    OrderModel,
    ProductModel,
    CouponModel,
  ],
  controllers: [orderController],
  providers: [
    CartService,
    RedisService,
    TokenService,
    JwtService,
    UserRepository,
    ProductRepository,
    CartRepository,
    BrandRepository,
    OrderRepository,
    OrderService,
    CouponRepository,
    StripeService,
  ],
})
export class OrderModule {}
