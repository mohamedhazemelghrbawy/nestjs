import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { userModule } from './modules/users/user.module.js';
import { RedisModule } from './common/redis/redis.module.js';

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
  ],
})
export class AppModule {}
