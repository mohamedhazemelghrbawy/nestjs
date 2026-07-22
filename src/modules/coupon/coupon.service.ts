import { ConflictException, Injectable } from '@nestjs/common';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import CouponRepository from '../../DB/models/repository/coupon.repository.js';
import { CreateCartDto } from '../cart/cart.dto.js';
import { type HUserDocument } from '../../DB/models/user.model.js';
import { CreateCouponDto } from './coupon.dto.js';
import UserRepository from '../../DB/models/repository/user.repository.js';

@Injectable()
export class CouponService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly couponRepo: CouponRepository,
  ) {}

  async createCoupon(body: CreateCouponDto, user: HUserDocument) {
    const { code, amount, fromDate, toDate } = body;

    if (
      await this.couponRepo.findOne({ filter: { code: code.toLowerCase() } })
    ) {
      throw new ConflictException('code already exist');
    }

    const coupon = await this.couponRepo.create({
      code,
      amount,
      fromDate,
      toDate,
      createdBy: user._id,
    });

    return coupon;
  }
}
