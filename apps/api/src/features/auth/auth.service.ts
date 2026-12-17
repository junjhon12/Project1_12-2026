import bcrypt from "bcryptjs";
import { eq, or } from "drizzle-orm";
import jwt from "jsonwebtoken";
import type { AuthUser, LoginInput, RegisterInput } from "@project1/shared";
import { env } from "../../config/env";
import { db } from "../../db/client";
import { users } from "../../db/schema";

const SALT_ROUNDS = 12;

export class AuthError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

export function signAuthToken(user: AuthUser): string {
  return jwt.sign(
    {
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function registerUser(input: RegisterInput): Promise<AuthUser> {
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.email, input.email), eq(users.username, input.username)))
    .limit(1);

  if (existing.length > 0) {
    throw new AuthError("Email or username is already registered", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const [created] = await db
    .insert(users)
    .values({
      username: input.username,
      email: input.email,
      passwordHash,
      role: "user",
    })
    .returning({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
    });

  if (!created) {
    throw new AuthError("Failed to create user account", 500);
  }

  return created;
}

export async function loginUser(input: LoginInput): Promise<AuthUser> {
  const [userRow] = await db
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, input.email))
    .limit(1);

  if (!userRow) {
    throw new AuthError("Invalid email or password", 401);
  }

  const isMatch = await bcrypt.compare(input.password, userRow.passwordHash);
  if (!isMatch) {
    throw new AuthError("Invalid email or password", 401);
  }

  return {
    id: userRow.id,
    username: userRow.username,
    email: userRow.email,
    role: userRow.role,
  };
}