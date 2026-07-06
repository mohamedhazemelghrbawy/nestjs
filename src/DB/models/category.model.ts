import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import { Hash } from '../../common/utils/security/hash.security.js';
import { retry } from 'rxjs';
import slugify from 'slugify';
import { User } from '../../common/decorators/user.decorator.js';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Category {
  @Prop({ type: String, required: true, min: 2, trim: true, unique: true })
  name: string;

  @Prop({
    type: String,
    default: function (this: Category) {
      return slugify(this.name, { replacement: '-', trim: true, lower: true });
    },
  })
  slug: string;

  @Prop([{ type: [Types.ObjectId], ref: User.name }])
  brands: Types.ObjectId[];

  @Prop({ type: String, required: true })
  image: string;

  @Prop({ type: String, required: true, min: 2, trim: true })
  slogan: string;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: User.name })
  updatedBy: Types.ObjectId;

  @Prop({ type: Date })
  deletedAt: Date;

  @Prop({ type: Types.ObjectId, ref: User.name })
  deletedBy: Types.ObjectId;
}
export const CategorySchema = SchemaFactory.createForClass(Category);
// CategorySchema.pre('save', function () {
//   console.log(this);
//   if (this.isModified('password')) {
//     this.password = Hash({ plainText: this.password });
//   }
// });

CategorySchema.pre(['findOneAndUpdate', 'updateOne'], function () {
  const updated = this.getUpdate() as UpdateQuery<Category>;

  if (updated.name) {
    updated.slug = slugify(updated.name, {
      replacement: '-',
      trim: true,
      lower: true,
    });
  }
});

export type HCategoryDocument = HydratedDocument<Category>;
export const CategoryModel = MongooseModule.forFeature([
  { name: Category.name, schema: CategorySchema },
]);
