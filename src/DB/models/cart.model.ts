import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import { Hash } from '../../common/utils/security/hash.security.js';
import { retry } from 'rxjs';
import slugify from 'slugify';
import { User } from '../../common/decorators/user.decorator.js';
import { Product } from './product.model.js';
import { Coupon } from './coupon.model.js';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class CartProducts {
  @Prop({ type: Types.ObjectId, ref: Product.name, required: true })
  productId: Types.ObjectId;

  @Prop({ type: Number, required: true })
  finalPrice: number;

  @Prop({ type: Number, required: true })
  quantity: number;
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Cart {
  @Prop({ type: [CartProducts] })
  products: CartProducts[];

  @Prop({ type: Number })
  subTotal: number;

  @Prop({
    type: Types.ObjectId,
    ref: Coupon.name,
  })
  coupon: Types.ObjectId | undefined;

  @Prop()
  discount: number;

  @Prop()
  totalPrice: number;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  createdBy: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['active', 'ordered', 'abandoned'],
    default: 'active',
  })
  status: string;

  @Prop({
    type: Boolean,
    default: false,
  })
  isDeleted: boolean;

  @Prop({ type: Date })
  deletedAt: Date;

  @Prop({ type: Types.ObjectId, ref: User.name })
  deletedBy: Types.ObjectId;
}
export const CartSchema = SchemaFactory.createForClass(Cart);
CartSchema.pre('save', function () {
  this.subTotal = this.products.reduce(
    (total, product) => total + product.quantity * product.finalPrice,
    0,
  );
});

CartSchema.pre(['findOneAndUpdate', 'updateOne'], function () {
  const updated = this.getUpdate() as UpdateQuery<Cart>;

  if (updated.name) {
    updated.slug = slugify(updated.name, {
      replacement: '-',
      trim: true,
      lower: true,
    });
  }
});

export type HCartDocument = HydratedDocument<Cart>;
export const CartModel = MongooseModule.forFeature([
  { name: Cart.name, schema: CartSchema },
]);
