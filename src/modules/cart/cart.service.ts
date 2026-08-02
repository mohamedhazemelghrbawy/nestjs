import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CreateCartDto, UpdateQuantityDto } from './cart.dto.js';
import { S3Service } from '../../common/service/s3.service.js';
import { HUserDocument } from '../../DB/models/user.model.js';
import { Types } from 'mongoose';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import CartRepository from '../../DB/models/repository/cart.repository.js';
import CouponRepository from '../../DB/models/repository/coupon.repository.js';

@Injectable()
export class CartService {
  constructor(
    private readonly productRepo: ProductRepository,
    private readonly cartRepo: CartRepository,
    private readonly couponRepo: CouponRepository,
  ) {}

  async createCart(body: CreateCartDto, user: HUserDocument) {
    const { productId, quantity } = body;

    const product = await this.productRepo.findOne({
      filter: {
        _id: productId,
        isDeleted: false,
        isActive: true,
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
            finalPrice: product.finalPrice,
          },
        ],
      });
      return newCart;
    }

    const productExist = cart.products.find(
      (product) => product.productId.toString() === productId.toString(),
    );

    if (productExist) {
      if (product.stock < productExist.quantity + quantity) {
        throw new BadGatewayException('Not enough stock');
      }

      productExist.quantity += quantity;
    } else {
      cart.products.push({
        productId: product._id,
        quantity,
        finalPrice: product.finalPrice,
      });
    }
    await cart.save();

    return cart;
  }

  async removeProductFromCart(productId: Types.ObjectId, user: HUserDocument) {
    // await this.productRepo.findOne({ filter: { _id: productId } });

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

    cart.products = cart.products.filter(
      (product) => product.productId.toString() !== productId.toString(),
    );

    await cart.save();

    return cart;
  }

  async updateProductQuantity(body: UpdateQuantityDto, user: HUserDocument) {
    const { productId, quantity } = body;
    // await this.productRepo.findOne({ filter: { _id: productId } });

    const productExist = await this.productRepo.findOne({
      filter: {
        _id: productId,
        isDeleted: false,
        isActive: true,
      },
    });

    if (!productExist) {
      throw new NotFoundException('Product not found');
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
        if (product.quantity + quantity > productExist.stock) {
          throw new BadGatewayException('Not enough stock');
        }
        product.quantity += quantity;

        return product;
      }
    });

    await cart.save();

    return cart;
  }

  async getMyCart(user: HUserDocument) {
    // const { productId, quantity } = body;

    const cart = await this.cartRepo.findOne({
      filter: {
        createdBy: user._id,
      },
      options: {
        populate: [
          {
            path: 'products.productId',
          },
        ],
      },
    });

    if (!cart) {
      throw new NotFoundException('cart not exist ');
    }

    // await cart.save();

    return cart;
  }

  async clearMyCart(user: HUserDocument) {
    // const { productId, quantity } = body;

    const cart = await this.cartRepo.findOne({
      filter: {
        createdBy: user._id,
      },
    });

    if (!cart) {
      throw new NotFoundException('cart not exist ');
    }

    cart.products = [];

    await cart.save();

    return cart;
  }

  async applyCoupon(couponName: string, user: HUserDocument) {
    // const { productId, quantity } = body;

    const cart = await this.cartRepo.findOne({
      filter: {
        createdBy: user._id,
      },
    });

    if (!cart) {
      throw new NotFoundException('cart not exist ');
    }

    if (cart.coupon) {
      throw new BadRequestException('Coupon already applied');
    }

    const coupon = await this.couponRepo.findOne({
      filter: {
        usedBy: { $nin: [user._id] },
        isDeleted: false,
        isActive: true,
        fromDate: { $lte: new Date() },
        toDate: { $gte: new Date() },
        code: couponName,
      },
    });

    if (!cart.products.length) {
      throw new BadRequestException('Cart is empty');
    }

    if (coupon) {
      cart.coupon = coupon._id;
      cart.discount = cart.subTotal * (coupon.amount / 100);
      cart.totalPrice = cart.subTotal - cart.discount;
    } else {
      throw new BadGatewayException('coupon not found or used before');
    }

    await cart.save();

    return cart;
  }
}
