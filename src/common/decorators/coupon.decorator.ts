import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  ValidationOptions,
  registerDecorator,
} from 'class-validator';

@ValidatorConstraint({ name: 'CustomKey', async: false })
export class CouponValidator implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    const obj = args.object as any;

    const fromDate = new Date(obj.fromDate);

    const toDate = new Date(obj.toDate);

    const nowDate = new Date();

    return fromDate >= nowDate && toDate < fromDate;
  }
  defaultMessage(args: ValidationArguments) {
    return `there is unValid date`;
  }
}
