import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { GenderEnum, RoleEnum } from '../../common/enum/user.enum.js';
import { HydratedDocument, Types } from 'mongoose';
import { Hash } from '../../common/utils/security/hash.security.js';
import { Product } from './product.model.js';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class User {
  @Prop({
    type: String,
    required: true,
    min: 2,
    trim: true,
  })
  userName: string;

  @Prop({
    type: String,
    required: true,
    min: 5,
    trim: true,
  })
  email: string;

  @Prop({
    type: String,
    required: true,
    min: 2,
    trim: true,
  })
  password: string;

  @Prop()
  changeCredential: Date;
  // @Prop({
  //   type: String,
  //   required: true,
  //   min: 2,
  //   trim: true,
  // })
  // confirmed: boolean;
  @Prop({
    type: Number,
  })
  age: number;

  @Prop({
    type: Boolean,
    default: false,
  })
  confirmed: boolean;

  @Prop({
    type: String,
  })
  phone?: string;

  @Prop({
    type: Types.ObjectId,
    ref: Product.name,
  })
  whishList: Types.ObjectId[];

  // @Prop({
  //   type: String,
  // })
  // address?: string;

  // @Prop({
  //   type: String,
  //   enum: GenderEnum,
  //   default: GenderEnum.male,
  // })
  //   gender?: GenderEnum;

  //   @Prop({
  //     type: String,
  //     enum: RoleEnum,
  //     default: GenderEnum.male,
  //   })
  //   role?: RoleEnum;

  //   @Prop({ type: String })
  //   profilePic?: string;
}
export const UserSchema = SchemaFactory.createForClass(User);
// UserSchema.pre('save', function () {
//   console.log(this);
//   if (this.isModified('password')) {
//     this.password = Hash({ plainText: this.password });
//   }
// });
export type HUserDocument = HydratedDocument<User>;
export const UserModel = MongooseModule.forFeature([
  { name: User.name, schema: UserSchema },
]);
