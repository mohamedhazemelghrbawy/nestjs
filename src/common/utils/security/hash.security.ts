import { hashSync, compareSync } from 'bcrypt';

export function Hash({
  plainText,
  salt_rounds = Number(process.env.salt_rounds),
}: {
  plainText: string;
  salt_rounds?: number;
}): string {
  return hashSync(plainText.toString(), Number(salt_rounds));
}

export function Compare({
  plainText,
  cipherText,
}: {
  plainText: string;
  cipherText: string;
}): boolean {
  return compareSync(plainText, cipherText);
}
