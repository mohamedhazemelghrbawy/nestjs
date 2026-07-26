import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import { Hash } from '../../common/utils/security/hash.security.js';
import { retry } from 'rxjs';
import slugify from 'slugify';
import { User } from '../../common/decorators/user.decorator.js';
import { Category } from './category.model.js';
import { SubCategory } from './subCategory.model.js';
import { Brand } from './brand.model.js';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Product {
  @Prop({ type: String, required: true, min: 2, trim: true })
  name: string;

  @Prop({ type: String, min: 2, trim: true })
  description: string;

  @Prop({
    type: String,
    default: function (this: Product) {
      return slugify(this.name, { replacement: '-', trim: true, lower: true });
    },
  })
  slug: string;
  @Prop({
    type: Types.ObjectId,
    ref: Brand.name,
    required: true,
  })
  brandId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: Category.name,
    required: true,
  })
  categoryId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: SubCategory.name,
    required: true,
  })
  subCategoryId: Types.ObjectId;
  @Prop({ type: String, required: true })
  mainImage: string;

  @Prop({ type: [String] })
  subImages: string[];

  @Prop({ type: Number, required: true })
  price: number;

  @Prop({ type: Number })
  discount: number;

  @Prop({ type: Number })
  finalPrice: number;

  @Prop({ type: Number })
  stock: number;

  @Prop({ type: Number })
  ratenum: number;

  @Prop({ type: Number })
  rateAvg: number;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: User.name })
  updatedBy: Types.ObjectId;

  @Prop({
    type: Boolean,
    default: true,
  })
  isActive: boolean;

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
export const ProductSchema = SchemaFactory.createForClass(Product);
// ProductSchema.pre('save', function () {
//   console.log(this);
//   if (this.isModified('password')) {
//     this.password = Hash({ plainText: this.password });
//   }
// });

ProductSchema.pre(['findOneAndUpdate', 'updateOne'], function () {
  const updated = this.getUpdate() as UpdateQuery<Product>;

  if (updated.name) {
    updated.slug = slugify(updated.name, {
      replacement: '-',
      trim: true,
      lower: true,
    });
  }
});

export type HProductDocument = HydratedDocument<Product>;
export const ProductModel = MongooseModule.forFeature([
  { name: Product.name, schema: ProductSchema },
]);
