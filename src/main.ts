import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ResponseStructure } from './common/interceptors/response.interceptor.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // app.useGlobalPipes(
  //   new ValidationPipe({
  //     whitelist: true,
  //     forbidNonWhitelisted: true,
  //   }),
  // );
  app.useGlobalInterceptors(new ResponseStructure());

  const port = process.env.PORT!;
  await app.listen(port);

  console.log(`Server is running on http://localhost:${port}`);
}

bootstrap();
