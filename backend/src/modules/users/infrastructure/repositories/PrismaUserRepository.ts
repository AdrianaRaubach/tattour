import { prisma } from "../../../../shared/database/prisma.js";
import type { User } from "../../domain/entities/User.js";
import type { UserRepository } from "../../domain/repositories/UserRepository.js";

export class PrismaUserRepository implements UserRepository {
  async create(user: User): Promise<User> {
    await prisma.user.create({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        cpf: user.cpf,
        passwordHash: user.passwordHash,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  async findByCpf(cpf: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { cpf } });
  }

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id }});
  }
}
