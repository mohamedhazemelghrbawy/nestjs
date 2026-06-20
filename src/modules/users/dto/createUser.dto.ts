// import * as z from 'zod';
// import {} from 'class-validator';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsString,
  IsStrongPassword,
  Length,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  Validate,
  ValidationOptions,
  registerDecorator,
  ValidateIf,
  IsOptional,
} from 'class-validator';
@ValidatorConstraint({ name: 'matchKey', async: false })
export class matchKey implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    console.log({ value, args });
    console.log(args.value, args.object[args.constraints[0]]);
    return args.value === args.object[args.constraints[0]];
  }

  defaultMessage(args: ValidationArguments) {
    return ` ${args.property} not match with ${args.constraints[0]}`;
  }
}

export function IsMatch(
  constraints: string[],
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints,
      validator: matchKey,
    });
  };
}

export class CreatUserDto {
  @Length(3, 15, { message: 'name is too short' })
  @IsNotEmpty()
  @IsString()
  userName: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  // @IsStrongPassword()
  password: string;

  @IsNotEmpty()
  @IsInt()
  age: number;

  @IsNotEmpty()
  @IsOptional()
  phone: string;

  @ValidateIf((data: CreatUserDto) => {
    return Boolean(data.password);
  })
  @IsMatch(['password'])
  cPassword: string;
}
export class SignInDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  // @IsStrongPassword()
  password: string;
}

// export const creatUserSchema = z
//   .strictObject({
//     name: z.string,
//     email: z.string,
//     age: z.number,
//     password: z.string,
//     cPassword: z.string,
//   })
//   .superRefine((args, ctx) => {
//     if (args.password !== args.cPassword) {
//       ctx.addIssue({
//         code: 'custom',
//         path: ['cPassword'],
//         message: 'password not match with cPassword',
//       });
//     }
//   });
