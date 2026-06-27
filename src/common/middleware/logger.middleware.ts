// import {
//   Injectable,
//   MiddlewareConsumer,
//   NestMiddleware,
//   NestModule,
// } from '@nestjs/common';
// import { NextFunction } from 'express';
// import TokenService from '../service/token.service.js';

// @Injectable()
// export class authentication implements NestMiddleware {
//   constructor(private readonly tokenService: TokenService) {}

//   use(req: Request, res: Response, next: NextFunction) {
//     console.log(req.headers);
//     next();
//   }
// }
