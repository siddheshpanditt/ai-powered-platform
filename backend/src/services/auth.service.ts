import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma';
import { JwtPayload } from '../types';

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw { status: 401, message: 'Invalid email or password' };

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw { status: 401, message: 'Invalid email or password' };

  const payload: JwtPayload = { userId: user.id, email: user.email, role: user.role };
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as `${number}${'s'|'m'|'h'|'d'|'w'|'y'}` | number;
  const token = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn });

  const { password: _, ...userWithoutPassword } = user;
  return { token, user: userWithoutPassword };
};

export const getCurrentUser = async (userId: number) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
  if (!user) throw { status: 404, message: 'User not found' };
  return user;
};
