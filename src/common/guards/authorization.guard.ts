import {
  Injectable,
  CanActivate,
  ExecutionContext,
  BadGatewayException,
  HttpException,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import TokenService from '../service/token.service.js';
import { TokenEnum } from '../enum/token.enum.js';
import { Reflector } from '@nestjs/core';
import { HttpErrorByCode } from '@nestjs/common/utils/http-error-by-code.util.js';
import { access_roles_key } from '../decorators/auth.decorator.js';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const Roles = this.reflector.get(
      access_roles_key,
      context.getHandler(),
    ) as string[];

    let req: any;

    if (context.getType() == 'http') {
      req = context.switchToHttp().getRequest();
    } else if (context.getType() == 'rpc') {
      req = context.switchToRpc().getContext();
    } else if (context.getType() == 'ws') {
    }
    if (!Roles.includes(req.user.role)) {
      throw new UnauthorizedException();
    }

    return true;
  }
}
