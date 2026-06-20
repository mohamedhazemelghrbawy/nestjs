import { Body, Controller, Post, ValidationPipe } from '@nestjs/common';
import { UserService } from './user.service.js';
import { CreatUserDto, SignInDto } from './dto/createUser.dto.js';
// import { ZodValidationPipe } from '../../common/pipes/user.pipe.js';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('signUp')
  signUp(
    @Body()
    body: CreatUserDto,
  ): any {
    return this.userService.signUp(body);
  }

  @Post('signIn')
  signIn(
    @Body()
    body: SignInDto,
  ): any {
    return this.userService.signIn(body);
  }

  // @Get()
  // getUsers(): string {
  //   return this.userService.getUsers();
  // }
}
