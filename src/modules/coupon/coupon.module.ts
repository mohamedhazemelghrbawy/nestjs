import { Module } from '@nestjs/common';
import { CouponController } from './coupon.controller';
import RedisService from '../../common/service/redis.service.js';
import TokenService from '../../common/service/token.service.js';
import { JwtService } from '@nestjs/jwt';
import { UserModel } from '../../DB/models/user.model.js';
import UserRepository from '../../DB/models/repository/user.repository.js';
import { CartModel } from '../../DB/models/cart.model.js';
import CartRepository from '../../DB/models/repository/cart.repository.js';
import { CartService } from '../cart/cart.service.js';
import CouponRepository from '../../DB/models/repository/coupon.repository.js';
import { CouponModel } from '../../DB/models/coupon.model.js';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import { ProductModel } from '../../DB/models/product.model.js';
import { CouponService } from './coupon.service.js';

@Module({
  imports: [UserModel, CouponModel, CartModel, ProductModel],
  controllers: [CouponController],
  providers: [
    CartService,
    RedisService,
    TokenService,
    JwtService,
    UserRepository,
    CouponRepository,
    CartRepository,
    ProductRepository,
    CouponService,
  ],
})
export class CouponModule {}
