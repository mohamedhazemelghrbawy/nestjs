import {
  Injectable,
  CanActivate,
  ExecutionContext,
  BadGatewayException,
  HttpException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import TokenService from '../service/token.service.js';
import { TokenEnum } from '../enum/token.enum.js';
import { Reflector } from '@nestjs/core';
import { HttpErrorByCode } from '@nestjs/common/utils/http-error-by-code.util.js';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const tokenType = this.reflector.getAll('tokenType', [
      context.getHandler(),
      context.getClass(),
    ]);

    let req: any;
    let authorization;
    if (context.getType() == 'http') {
      req = context.switchToHttp().getRequest();
      authorization = req.headers.authorization;
    } else if (context.getType() == 'rpc') {
      req = context.switchToRpc().getContext();
    } else if (context.getType() == 'ws') {
    }

    if (!authorization || authorization == null) {
      throw new BadGatewayException('token not exist');
    }

    const [prefix, token] = authorization.split(' ');

    if (!token || !prefix) {
      throw new BadGatewayException('Invalid token');
    }

    if (!process.env.ACCESS_SECRET_KEY_USER) {
      throw new BadGatewayException('SECRET_KEY missing');
    }

    const { ACCESS_SECRET_KEY, REFRESH_SECRET_KEY } =
      await this.tokenService.getSignature(prefix);
    let secret =
      token == TokenEnum.access_token ? ACCESS_SECRET_KEY : REFRESH_SECRET_KEY;

    console.log(secret);
    console.log(token);
    console.log(prefix);
    console.log(tokenType);
    try {
      var { decoded, user } = await this.tokenService.decodeToken_and_fetchUser(
        token,
        secret!,
      );
    } catch (error) {
      throw new HttpException({ message: 'invalid token', error }, 400);
    }

    req.user = user;
    req.decoded = decoded;

    return true;
  }
}
