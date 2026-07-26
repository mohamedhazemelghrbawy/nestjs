import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { userModule } from './modules/users/user.module.js';
import { RedisModule } from './common/redis/redis.module.js';
import TokenService from './common/service/token.service.js';
import { BrandModule } from './modules/brand/brand.module.js';
import { CategoryModule } from './modules/category/category.module.js';
import { ProductModel } from './DB/models/product.model.js';
import { ProductModule } from './modules/product/product.module.js';
import { SubCategoryModel } from './DB/models/subCategory.model.js';
import { SubCategoryModule } from './modules/subCategory/subCategory.module.js';
import { CouponModule } from './modules/coupon/coupon.module.js';
import { OrderModule } from './modules/order/order.module.js';
import { CartModule } from './modules/cart/cart.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env'],
      isGlobal: true,
    }),

    MongooseModule.forRoot(process.env.MONGO_URI!, {
      onConnectionCreate: (connection) => {
        connection.on('connected', () =>
          console.log('connected to db successfully......😍'),
        );
        return connection;
      },
    }),
    userModule,
    RedisModule,
    BrandModule,
    CategoryModule,
    ProductModule,
    SubCategoryModule,
    CouponModule,
    OrderModule,
    CartModule,
  ],
})
export class AppModule {}
