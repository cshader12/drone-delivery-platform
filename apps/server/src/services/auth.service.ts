import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { generateTokens } from '../utils/jwt';
import pino from 'pino';

const prisma = new PrismaClient();
const logger = pino();

export interface RegisterRequest {
  companyName: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export async function registerCompany(data: RegisterRequest) {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(data.password, 10);

  // Create company
  const company = await prisma.company.create({
    data: {
      name: data.companyName,
      email: data.email,
      subscriptionPlan: 'starter',
      billingStatus: 'active',
    },
  });

  // Create admin user
  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      companyId: company.id,
      role: 'admin',
      status: 'active',
    },
  });

  // Log audit
  await prisma.auditLog.create({
    data: {
      companyId: company.id,
      userId: user.id,
      entityType: 'user',
      entityId: user.id,
      action: 'created',
    },
  });

  // Generate tokens
  const tokens = generateTokens({
    userId: user.id,
    companyId: company.id,
    email: user.email,
    roles: [user.role],
  });

  logger.info(
    { userId: user.id, companyId: company.id },
    'Company and user registered'
  );

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    },
    company: {
      id: company.id,
      name: company.name,
    },
    ...tokens,
  };
}

export async function loginUser(data: LoginRequest) {
  // Find user
  const user = await prisma.user.findUnique({
    where: { email: data.email },
    include: { company: true },
  });

  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Check password
  const passwordMatch = await bcrypt.compare(data.password, user.passwordHash);

  if (!passwordMatch) {
    throw new Error('Invalid email or password');
  }

  // Check user status
  if (user.status !== 'active') {
    throw new Error('User account is not active');
  }

  // Check company status
  if (user.company.billingStatus === 'suspended') {
    throw new Error('Company account is suspended');
  }

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  // Generate tokens
  const tokens = generateTokens({
    userId: user.id,
    companyId: user.companyId,
    email: user.email,
    roles: [user.role],
  });

  logger.info({ userId: user.id, companyId: user.companyId }, 'User logged in');

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    },
    company: {
      id: user.company.id,
      name: user.company.name,
    },
    ...tokens,
  };
}

export async function refreshAccessToken(refreshToken: string) {
  // Import here to avoid circular dependency
  const { verifyRefreshToken } = await import('../utils/jwt');

  try {
    const payload = verifyRefreshToken(refreshToken);

    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { company: true },
    });

    if (!user || user.status !== 'active' || user.company.billingStatus === 'suspended') {
      throw new Error('User is no longer valid');
    }

    // Generate new tokens
    const tokens = generateTokens({
      userId: user.id,
      companyId: user.companyId,
      email: user.email,
      roles: [user.role],
    });

    logger.info({ userId: user.id }, 'Access token refreshed');

    return tokens;
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Verify current password
  const passwordMatch = await bcrypt.compare(currentPassword, user.passwordHash);

  if (!passwordMatch) {
    throw new Error('Current password is incorrect');
  }

  // Hash new password
  const newPasswordHash = await bcrypt.hash(newPassword, 10);

  // Update password
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newPasswordHash },
  });

  // Log audit
  await prisma.auditLog.create({
    data: {
      companyId: user.companyId,
      userId: user.id,
      entityType: 'user',
      entityId: user.id,
      action: 'updated',
      changes: { changedPassword: true },
    },
  });

  logger.info({ userId }, 'Password changed');
}
