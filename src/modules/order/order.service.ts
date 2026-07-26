import {
  BadGatewayException,
  ConflictException,
  HttpException,
  Injectable,
} from '@nestjs/common';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import CouponRepository from '../../DB/models/repository/coupon.repository.js';
import { type HUserDocument } from '../../DB/models/user.model.js';
import OrderRepository from '../../DB/models/repository/order.repository.js';
import { CreateOrderDto } from './order.dto.js';
import CartRepository from '../../DB/models/repository/cart.repository.js';
import { PaymentMethod, PaymentStatus } from '../../common/enum/order.enum.js';
import { Types } from 'mongoose';
import { StripeService } from '../../common/service/stripe.service.js';
import { Cart } from '../../DB/models/cart.model.js';
import { OrderSchema } from '../../DB/models/order.model.js';

@Injectable()
export class OrderService {
  constructor(
    private readonly productRepo: ProductRepository,
    private readonly orderRepo: OrderRepository,
    private readonly couponRepo: CouponRepository,
    private readonly cartRepo: CartRepository,
    private readonly stripeService: StripeService,
  ) {}

  async createOrder(body: CreateOrderDto, user: HUserDocument) {
    const { phone, address, couponCode, paymentMethod } = body;

    let coupon;
    if (couponCode) {
      coupon = await this.couponRepo.findOne({
        filter: {
          code: couponCode.toLowerCase(),
          // usedBy: user._id,
        },
      });

      console.log({ coupon });
      if (!coupon) {
        throw new ConflictException('coupon not found or before used');
      }
      if (coupon.usedBy.includes(user._id)) {
        throw new ConflictException('Coupon already used');
      }
    }

    const cart = await this.cartRepo.findOne({
      filter: {
        createdBy: user._id,
      },
    });

    if (!cart || !cart.products.length) {
      throw new BadGatewayException('Cart not exist or not has products');
    }

    for (const product of cart.products) {
      const productExist = await this.productRepo.findOne({
        filter: { _id: product.productId, stock: { $gte: product.quantity } },
      });
      if (!productExist) {
        throw new BadGatewayException('product not found or not of stock');
      }
    }

    const order = await this.orderRepo.create({
      createdBy: user._id,
      userId: user._id,
      phone,
      address,
      cart: cart._id,
      totalPrice: couponCode
        ? cart.subTotal - cart.subTotal * (coupon.amount / 100)
        : cart.subTotal,
      coupon: couponCode ? coupon._id : undefined,
      paymentMethod,
      status:
        paymentMethod === PaymentMethod.CASH
          ? PaymentStatus.PAID
          : PaymentStatus.PENDING,
    });

    if (!order) {
      throw new HttpException('Faild to creat order', 500);
    }

    for (const product of cart.products) {
      await this.productRepo.findOneAndUpdate({
        filter: {
          _id: product.productId,
        },
        update: {
          $inc: {
            stock: -product.quantity,
          },
        },
      });
    }

    if (couponCode) {
      await this.couponRepo.findOneAndUpdate({
        filter: { code: couponCode.toLowerCase() },
        update: {
          $push: {
            usedBy: user._id,
          },
        },
      });
    }

    if (paymentMethod == PaymentMethod.CASH) {
      await this.cartRepo.findOneAndUpdate({
        filter: { createdBy: user._id },
        update: {
          products: [],
        },
      });
    }
    return order;
  }

  async stripePayment(id: Types.ObjectId, user: HUserDocument) {
    const order = await this.orderRepo.findOne({
      filter: {
        _id: id,
        paymentMethod: PaymentMethod.CARD,
        status: PaymentStatus.PENDING,
      },
      options: {
        populate: [
          {
            path: 'cart',
            populate: [{ path: 'products.productId' }],
          },
        ],
      },
    });

    if (!order) {
      throw new BadGatewayException('order not found');
    }
    const session = await this.stripeService.createCheckoutSession({
      customer_email: user.email,
      metadata: {
        orderId: order._id.toString(),
      },
      line_items: order.cart['products'].map((product: any) => {
        return {
          price_data: {
            currency: 'usd',
            product_data: {
              name: product.productId.name,
            },
            unit_amount: product.finalPrice,
          },
          quantity: product.quantity,
        };
      }),
    });
    return session;
  }

  async refundOrder(id: Types.ObjectId, user: HUserDocument) {
    const order = await this.orderRepo.findOneAndUpdate({
      filter: {
        _id: id,
        status: { $in: [PaymentStatus.PAID] },
      },
      update: {
        status: PaymentStatus.REFUNDED,
        orderChanges: {
          refunAt: new Date(),
        },
      },
    });

    if (!order) {
      throw new BadGatewayException('order not found');
    }

    await this.stripeService.createRefundPayment(order.paymentIntent);

    return order;
  }

  async webhook(body: any) {
    const orderId = body.data.object.metadata.orderId;

    const paymentIntent = body.data.object.payment_intent;

    console.log({
      orderId,
      paymentIntent,
    });

    const order = await this.orderRepo.findOneAndUpdate({
      filter: {
        _id: orderId,
      },
      update: {
        status: PaymentStatus.PAID,
        orderChanges: {
          paidAt: new Date(),
        },
        paymentIntent,
      },
    });

    return order;
  }
}
