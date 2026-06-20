import { JwtService, JwtSignOptions, JwtVerifyOptions } from '@nestjs/jwt';
import { JwtPayload } from 'jsonwebtoken';

class TokenService {
  constructor(private jwtService: JwtService) {}

  generateToken = ({
    payload,
    options,
  }: {
    payload: object;
    options?: JwtSignOptions;
  }): Promise<string> => {
    return this.jwtService.signAsync(payload, options);
  };

  verifyToken = ({
    token,
    options,
  }: {
    options: JwtVerifyOptions;
    token: string;
  }): Promise<JwtPayload> => {
    return this.jwtService.verifyAsync(token, options);
  };
}

export default TokenService;
