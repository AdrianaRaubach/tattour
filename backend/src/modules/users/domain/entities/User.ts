import { randomUUID } from "node:crypto";
import { z } from "zod";

function isValidCpf(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");

  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  const calculateDigit = (base: string): number => {
    let sum = 0;
    let weight = base.length + 1;

    for (const digit of base) {
      sum += Number(digit) * weight;
      weight -= 1;
    }

    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const firstDigit = calculateDigit(digits.slice(0, 9));
  const secondDigit = calculateDigit(digits.slice(0, 9) + firstDigit);

  return digits.slice(9) === `${firstDigit}${secondDigit}`;
}

export class InvalidUserDataError extends Error {}

const schema = z.object({
  name: z.string().min(3, "Informe seu nome completo."),
  email: z.string().email("Informe seu email."),
  cpf: z.string().refine(isValidCpf, "Informe um CPF válido.")
});

export type UserProps = {
  id?: string;
  name: string;
  email: string;
  cpf: string;
  passwordHash: string;
  createdAt?: Date;
  updatedAt?: Date;
};

export class User {
  public readonly id: string;
  public readonly name: string;
  public readonly email: string;
  public readonly cpf: string;
  public readonly passwordHash: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(props: Required<UserProps>) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.cpf = props.cpf;
    this.passwordHash = props.passwordHash;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  public static create(props: UserProps): User {
    const name = props.name.trim();
    const email = props.email.trim().toLocaleLowerCase();
    const cpf = props.cpf.replace(/\D/g, "");

    const resultValidate = schema.safeParse({ name, email, cpf });
    if (!resultValidate.success) {
      throw new InvalidUserDataError(resultValidate.error.issues[0].message);
    }

    return new User({
      id: props.id ?? randomUUID(),
      name,
      email,
      cpf,
      passwordHash: props.passwordHash,
      createdAt: props.createdAt ?? new Date(),
      updatedAt: props.updatedAt ?? new Date()
    });
  }
}
