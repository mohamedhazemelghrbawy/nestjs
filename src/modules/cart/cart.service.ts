import {
  BadGatewayException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CreateCartDto, UpdateProuctDto } from './cart.dto.js';
import { S3Service } from '../../common/service/s3.service.js';
import { HUserDocument } from '../../DB/models/user.model.js';
import { Types } from 'mongoose';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import CartRepository from '../../DB/models/repository/cart.repository.js';

@Injectable()
export class CartService {
  constructor(
    private readonly productRepo: ProductRepository,
    private readonly cartRepo: CartRepository,
  ) {}

  async createCart(body: CreateCartDto, user: HUserDocument) {
    const { productId, quantity } = body;

    const product = await this.productRepo.findOne({
      filter: {
        _id: productId,
        stock: { $gte: quantity },
      },
    });

    if (!product) {
      throw new BadGatewayException('product not exist or not enough quantity');
    }

    const cart = await this.cartRepo.findOne({
      filter: { createdBy: user._id },
    });

    if (!cart) {
      const newCart = await this.cartRepo.create({
        createdBy: user._id,
        products: [
          {
            productId: product._id,
            quantity,
            finalPrice: product.price,
          },
        ],
      });
      return newCart;
    }

    const productExist = cart.products.find(
      (product) => product.productId.toString() === productId.toString(),
    );

    if (productExist) {
      throw new BadGatewayException('product already exist in cart');
    }
    cart.products.push({
      productId: product._id,
      quantity,
      finalPrice: product.price,
    });

    await cart.save();

    return cart;
  }

  async removeProductFromCart(productId: Types.ObjectId, user: HUserDocument) {
    await this.productRepo.findOne({ filter: { _id: productId } });

    if (!(await this.productRepo.findOne({ filter: { _id: productId } }))) {
      throw new NotFoundException('product not exist ');
    }

    const cart = await this.cartRepo.findOne({
      filter: {
        createdBy: user._id,
        'products.productId': new Types.ObjectId(productId),
      },
    });

    if (!cart) {
      throw new NotFoundException('cart not exist ');
    }

    cart.products.filter(
      (product) => product.productId.toString() != productId.toString(),
    );

    await cart.save();

    return cart;
  }

  async updateProductQuantity(body: UpdateProuctDto, user: HUserDocument) {
    const { productId, quantity } = body;
    await this.productRepo.findOne({ filter: { _id: productId } });

    if (!(await this.productRepo.findOne({ filter: { _id: productId } }))) {
      throw new NotFoundException('product not exist ');
    }

    const cart = await this.cartRepo.findOne({
      filter: {
        createdBy: user._id,
        'products.productId': new Types.ObjectId(productId),
      },
    });

    if (!cart) {
      throw new NotFoundException('cart not exist ');
    }

    cart.products.find((product) => {
      if (product.productId.toString() == productId.toString()) {
        product.quantity += quantity;

        return product;
      }
    });

    await cart.save();

    return cart;
  }
}
