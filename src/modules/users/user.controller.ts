import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  SetMetadata,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { UserService } from './user.service.js';
import {
  ConfirmEmailDto,
  CreatUserDto,
  ForgePasswordDto,
  ResendOtpDto,
  SendForgetOtpDto,
  SignInDto,
  UpdatePasswordDto,
} from './dto/createUser.dto.js';
import { AuthenticationGuard } from '../../common/guards/authentication.guard.js';
import { TokenEnum } from '../../common/enum/token.enum.js';
import {
  Auth,
  Roles,
  TokenType,
} from '../../common/decorators/auth.decorator.js';
import { AuthorizationGuard } from '../../common/guards/authorization.guard.js';
import { RoleEnum } from '../../common/enum/user.enum.js';
import { User } from '../../common/decorators/user.decorator.js';
import { type HUserDocument } from '../../DB/models/user.model.js';
import {
  FileFieldsInterceptor,
  FileInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';
import { multerCloud } from '../../common/utils/multer.utils.js';
import { Store_enum } from '../../common/enum/mutlter.enum.js';
// import { ZodValidationPipe } from '../../common/pipes/user.pipe.js';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('signUp')
  signUp(@Body() body: CreatUserDto) {
    return this.userService.signUp(body);
  }

  @Post('signIn')
  signIn(
    @Body()
    body: SignInDto,
  ): any {
    return this.userService.signIn(body);
  }

  // @SetMetadata('tokenType', TokenEnum.access_token)
  @Get()
  // @Auth({ token_type: TokenEnum.access_token, access_roles: [RoleEnum.user] })
  // @TokenType()
  // @Roles([RoleEnum.user])
  // @UseGuards(AuthenticationGuard, AuthorizationGuard)
  getUsers(@Req() req: any) {
    console.log(req.user, req.decoded);
    return this.userService.getUsers();
  }

  @Get('/profile')
  @TokenType()
  @UseGuards(AuthenticationGuard)
  getProfile(@User() user: HUserDocument) {
    return { user };
  }

  @Post('confirm-email')
  confirmEmail(@Body() body: ConfirmEmailDto) {
    return this.userService.confirmedEmail(body);
  }

  @Post('resend-otp')
  resendOtp(@Body() body: ResendOtpDto) {
    return this.userService.resendConfirmOtp(body);
  }

  @Patch('update-password')
  @UseGuards(AuthenticationGuard)
  updatePassword(@Body() body: UpdatePasswordDto, @User() user: HUserDocument) {
    return this.userService.updatePassword(body, user);
  }

  @Post('forget-password/send-otp')
  sendForgetOtp(@Body() body: SendForgetOtpDto) {
    return this.userService.sendForgetOtp(body);
  }

  @Post('forget-password')
  forgetPassword(@Body() body: ForgePasswordDto) {
    return this.userService.forgetPassword(body);
  }

  // @Post('logout')
  // logout(
  //   @Body()
  //   body: any,
  // ): any {
  //   return this.userService.logout(body);
  // }

  @Post('/upload')
  @UseInterceptors(
    FileInterceptor('attachment', multerCloud({ store_type: Store_enum.disk })),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return file;
  }

  @Post('/upload/profile-image')
  @UseInterceptors(
    FileInterceptor('attachment', multerCloud({ store_type: Store_enum.disk })),
  )
  uploadProfileImage(@UploadedFile() file: Express.Multer.File) {
    return this.userService.uploadProfileImage(file);
  }

  @Post('/uploadFiles')
  @UseInterceptors(
    FilesInterceptor(
      'attachments',
      4,
      multerCloud({ store_type: Store_enum.disk }),
    ),
  )
  uploadFiles(@UploadedFile() files: Express.Multer.File[]) {
    return files;
  }

  @Post('/upload')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'files', maxCount: 4 },
        { name: 'file', maxCount: 1 },
      ],
      multerCloud({ store_type: Store_enum.disk }),
    ),
  )
  uploadFileField(
    @UploadedFiles()
    files: {
      files: Express.Multer.File[];
      file: Express.Multer.File;
    },
  ) {
    return files;
  }
}
