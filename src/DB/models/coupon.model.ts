import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import { User } from '../../common/decorators/user.decorator.js';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Coupon {
  @Prop({ type: [{ type: Types.ObjectId, ref: User.name }] })
  usedBy: Types.ObjectId[];

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Number, min: 1, max: 100, required: true })
  amount: number;

  @Prop({
    type: String,
    required: true,
    min: 2,
    trim: true,
    unique: true,
    lowercase: true,
  })
  code: string;

  @Prop({ type: Date, required: true })
  fromDate: Date;

  @Prop({ type: Date, required: true })
  toDate: Date;

  @Prop({
    type: Boolean,
    default: true,
  })
  isActive: boolean;
}

export const CouponSchema = SchemaFactory.createForClass(Coupon);

export type HCouponDocument = HydratedDocument<Coupon>;
export const CouponModel = MongooseModule.forFeature([
  { name: Coupon.name, schema: CouponSchema },
]);
