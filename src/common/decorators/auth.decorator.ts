import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { TokenEnum } from '../enum/token.enum.js';
import { RoleEnum } from '../enum/user.enum.js';
import { AuthenticationGuard } from '../guards/authentication.guard.js';
import { AuthorizationGuard } from '../guards/authorization.guard.js';

export const TokenType = (token_type: TokenEnum = TokenEnum.access_token) => {
  return SetMetadata('tokenType', token_type);
};

export const access_roles_key = 'access_roles_keys';

export const Roles = (access_roles: RoleEnum[]) => {
  return SetMetadata(access_roles_key, access_roles);
};

export function Auth({
  token_type,
  access_roles,
}: {
  token_type: TokenEnum;
  access_roles: RoleEnum[];
}) {
  return applyDecorators(
    TokenType(token_type),
    Roles(access_roles),
    UseGuards(AuthenticationGuard, AuthorizationGuard),
  );
}
