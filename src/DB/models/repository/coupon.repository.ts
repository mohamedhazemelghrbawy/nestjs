import { Model } from 'mongoose';
import BaseRepository from './base.repository';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { Cart } from '../cart.model.js';
import { Coupon } from '../coupon.model.js';

@Injectable()
class CouponRepository extends BaseRepository<Coupon> {
  constructor(@InjectModel(Coupon.name) protected model: Model<Coupon>) {
    super(model);
  }
}

export default CouponRepository;
