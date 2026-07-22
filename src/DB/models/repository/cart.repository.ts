import { Model } from 'mongoose';
import BaseRepository from './base.repository';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { Cart } from '../cart.model.js';

@Injectable()
class CartRepository extends BaseRepository<Cart> {
  constructor(@InjectModel(Cart.name) protected model: Model<Cart>) {
    super(model);
  }
}

export default CartRepository;
