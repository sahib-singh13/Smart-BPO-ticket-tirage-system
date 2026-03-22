const crypto = require("crypto");
const prisma = require("../db/mysql/prisma");
const { signAccessToken } = require("../utils/jwt");
const { hashPassword, comparePassword } = require("../utils/hash");
const { Roles } = require("@smart-bpo/shared-types");
const config = require("../config");

function hashRefreshToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function buildAccessToken(user) {
  return signAccessToken({
    sub: user.id,
    role: user.role,
    email: user.email
  });
}

async function createUser({ email, password, role = Roles.CUSTOMER }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const error = new Error("Email already registered");
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role
    }
  });

  return issueTokens(user);
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  return issueTokens(user);
}

async function issueTokens(user) {
  const accessToken = buildAccessToken(user);
  const refreshToken = crypto.randomBytes(48).toString("hex");
  const tokenHash = hashRefreshToken(refreshToken);
  const expiresAt = new Date(
    Date.now() + config.refreshTokenTtlDays * 24 * 60 * 60 * 1000
  );

  await prisma.refreshToken.create({
    data: {
      tokenHash,
      userId: user.id,
      expiresAt
    }
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role
    },
    accessToken,
    refreshToken
  };
}

async function rotateRefreshToken(refreshToken) {
  const tokenHash = hashRefreshToken(refreshToken);
  const existing = await prisma.refreshToken.findFirst({
    where: {
      tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() }
    },
    include: { user: true }
  });

  if (!existing) {
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }

  await prisma.refreshToken.update({
    where: { id: existing.id },
    data: { revokedAt: new Date() }
  });

  return issueTokens(existing.user);
}

module.exports = {
  createUser,
  login,
  rotateRefreshToken
};
