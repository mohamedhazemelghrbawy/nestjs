import { Global, Module } from '@nestjs/common';
import { createClient } from 'redis';

@Global()
@Module({
  imports: [],
  controllers: [],
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: async () => {
        const redis = await createClient({
          url: process.env.REDIS_URL,
        });
        console.log('redis connected successfuly');
        await redis.connect();
        redis.on('error', (err) => {
          console.log('redis connected failed ', err);
        });
        return redis;
      },
    },
  ],
  exports: ['REDIS_CLIENT'],
})
export class RedisModule {}
