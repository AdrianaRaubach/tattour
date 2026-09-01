import { randomUUID } from "node:crypto";
import { z } from "zod";

export class InvalidUserDataError extends Error {}

const schema = z.object({
  name: z.string().min(3, "Informe seu nome completo."),
  email: z.string().email("Informe seu email."),
});

export type UserProps = {
  id?: string;
  email: string;
  passwordHash: string;
  createdAt?: Date;
  updatedAt?: Date;
};

export class User {
  public readonly id: string;
  public readonly email: string;
  public readonly passwordHash: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(props: Required<UserProps>) {
    this.id = props.id;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  public static create(props: UserProps): User {
    const email = props.email.trim().toLocaleLowerCase();

    const resultValidate = schema.safeParse({ email });
    if (!resultValidate.success) {
      throw new InvalidUserDataError(resultValidate.error.issues[0].message);
    }

    return new User({
      id: props.id ?? randomUUID(),
      email,
      passwordHash: props.passwordHash,
      createdAt: props.createdAt ?? new Date(),
      updatedAt: props.updatedAt ?? new Date()
    });
  }
}
