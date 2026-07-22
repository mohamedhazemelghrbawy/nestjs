import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import slugify from 'slugify';

import { Category } from './category.model.js';
import { User } from '../../common/decorators/user.decorator.js';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class SubCategory {
  @Prop({
    type: String,
    required: true,
    minlength: 2,
    trim: true,
    unique: true,
  })
  name: string;

  @Prop({
    type: String,
    default: function (this: SubCategory) {
      return slugify(this.name, {
        replacement: '-',
        trim: true,
        lower: true,
      });
    },
  })
  slug: string;

  @Prop({
    type: Types.ObjectId,
    ref: Category.name,
    required: true,
  })
  categoryId: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
  })
  image: string;

  @Prop({
    type: String,
    minlength: 2,
    trim: true,
  })
  slogan: string;

  @Prop({
    type: Boolean,
    default: false,
  })
  isDeleted: boolean;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  createdBy: Types.ObjectId;
  // @Prop({
  //   type: Types.ObjectId,
  //   ref: User.name,
  // })
  // updatedBy: Types.ObjectId;

  @Prop({
    type: Date,
  })
  deletedAt: Date;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
  })
  deletedBy: Types.ObjectId;
}

export const SubCategorySchema = SchemaFactory.createForClass(SubCategory);

// SubCategorySchema.pre(['findOneAndUpdate', 'updateOne'], function () {
//   const updated = this.getUpdate() as UpdateQuery<SubCategory>;

//   if (updated.name) {
//     updated.slug = slugify(updated.name, {
//       replacement: '-',
//       trim: true,
//       lower: true,
//     });
//   }
// });

export type HSubCategoryDocument = HydratedDocument<SubCategory>;

export const SubCategoryModel = MongooseModule.forFeature([
  {
    name: SubCategory.name,
    schema: SubCategorySchema,
  },
]);
