import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import { db } from "../config/db.js";
import { users, refreshTokens } from "../../shared/schema.js";
import { eq } from "drizzle-orm";

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET!;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET!;

// Utility: Generate Access Token
function generateAccessToken(id: string, email: string, username: string, role: string, plan: string) {
  return jwt.sign({ id, email, username, role, plan }, ACCESS_TOKEN_SECRET, { expiresIn: "24h" });
}

// Utility: Generate Refresh Token
const generateRefreshToken = (userId: string) => {
  return jwt.sign({ userId }, REFRESH_TOKEN_SECRET, { expiresIn: "30d" });
};

// POST /api/auth/register
export const register = async (req: Request, res: Response) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    // Check if user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser[0]) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    // Check if username already exists
    const existingUsername = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (existingUsername[0]) {
      return res.status(400).json({ message: "Username already taken" });
    }

    // Hash password
    const hashedPassword = await argon2.hash(password);

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        username: username,
        email: email,
        password: hashedPassword,
        role: "viewer", // Default role
        plan: "free", // Default plan
        seatsUsed: 1,
        seatsLimit: 1,
        subscriptionStatus: "active",
      })
      .returning();

    // Generate access token
    const accessToken = generateAccessToken(
      newUser.id,
      newUser.email,
      newUser.username,
      newUser.role,
      newUser.plan
    );

    // Generate refresh token
    const refreshToken = generateRefreshToken(newUser.id);
    const hashedRefreshToken = await argon2.hash(refreshToken);

    // Store refresh token
    await db.insert(refreshTokens).values({ 
      userId: newUser.id, 
      token: hashedRefreshToken,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    res.status(201).json({ 
      accessToken,
      refreshToken,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        plan: newUser.plan
      }
    });

  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/auth/login
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user[0]) return res.status(401).json({ message: "Invalid credentials" });

    const isPasswordValid = await argon2.verify(user[0].password, password);
    if (!isPasswordValid) return res.status(401).json({ message: "Invalid credentials" });

    // Check subscription status
    if (user[0].subscriptionStatus !== "active") {
      return res.status(401).json({ message: "Account is not active" });
    }

    const accessToken = generateAccessToken(
      user[0].id,
      user[0].email,
      user[0].username,
      user[0].role,
      user[0].plan
    );

    const refreshToken = generateRefreshToken(user[0].id);
    const hashedRefreshToken = await argon2.hash(refreshToken);

    // Store refresh token
    await db.insert(refreshTokens).values({ 
      userId: user[0].id, 
      token: hashedRefreshToken,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    res.json({ 
      accessToken,
      refreshToken,
      user: {
        id: user[0].id,
        username: user[0].username,
        email: user[0].email,
        role: user[0].role,
        plan: user[0].plan
      }
    });

  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/auth/refresh
export const refreshToken = async (req: Request, res: Response) => {
  const { refreshToken: token } = req.body;
  if (!token) return res.status(401).json({ message: "No refresh token" });

  try {
    const payload = jwt.verify(token, REFRESH_TOKEN_SECRET) as { userId: string };

    const storedTokens = await db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.userId, payload.userId));

    const tokenIsValid = await Promise.any(
      storedTokens.map((t) => argon2.verify(t.token, token))
    ).catch(() => false);

    if (!tokenIsValid) return res.status(401).json({ message: "Invalid refresh token" });

    // Fetch user again to include info in new access token
    const user = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
    if (!user[0]) return res.status(401).json({ message: "User not found" });

    // Rotate token
    const newRefreshToken = generateRefreshToken(payload.userId);
    const hashedNewRefreshToken = await argon2.hash(newRefreshToken);

    await db.delete(refreshTokens).where(eq(refreshTokens.userId, payload.userId));
    await db.insert(refreshTokens).values({ 
      userId: payload.userId, 
      token: hashedNewRefreshToken,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    });

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    const accessToken = generateAccessToken(
      user[0].id,
      user[0].email,
      user[0].username,
      user[0].role,
      user[0].plan
    );

    res.json({ accessToken, refreshToken: newRefreshToken });

  } catch (err) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }
};

// POST /api/auth/logout
export const logout = async (req: Request, res: Response) => {
  const token = req.cookies.refreshToken;
  if (token) {
    try {
      const payload = jwt.verify(token, REFRESH_TOKEN_SECRET) as { userId: string };
      await db.delete(refreshTokens).where(eq(refreshTokens.userId, payload.userId));
    } catch (err) {
      // Invalid token, just continue
    }
  }
  res.clearCookie("refreshToken");
  res.status(200).json({ message: "Logged out successfully!" });
};

// GET /api/auth/protected
export const protectedRoute = (req: Request, res: Response) => {
  // @ts-ignore
  const { id, username, email, role, plan } = req.user;
  res.json({ message: `Hello ${username} (${email}) - your role is ${role}, plan is ${plan}` });
};

// GET /api/auth/me
export const getMe = async (req: Request, res: Response) => {
  try {
    // The authenticate middleware has already verified the token
    // @ts-ignore
    const user = req.user;
    
    // Get fresh user data from database
    const [userData] = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        plan: users.plan,
        subscriptionStatus: users.subscriptionStatus,
        seatsUsed: users.seatsUsed,
        seatsLimit: users.seatsLimit,
        features: users.features,
        createdAt: users.createdAt
      })
      .from(users)
      .where(eq(users.id, user.id));

    if (!userData) {
      return res.status(404).json({ error: "User not found" });
    }

    if (userData.subscriptionStatus !== 'active') {
      return res.status(403).json({ error: "User account is not active" });
    }

    res.json({ user: userData });
  } catch (error) {
    console.error("Get me error:", error);
    res.status(500).json({ error: "Failed to get user data" });
  }
};

// GET /api/auth/validate-token
export const validateToken = async (req: Request, res: Response) => {
  try {
    // The authenticate middleware has already verified the token
    // @ts-ignore
    const user = req.user;
    
    // Get fresh user data from database
    const [userData] = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        plan: users.plan,
        subscriptionStatus: users.subscriptionStatus,
        seatsUsed: users.seatsUsed,
        seatsLimit: users.seatsLimit,
        features: users.features,
        createdAt: users.createdAt
      })
      .from(users)
      .where(eq(users.id, user.id));

    if (!userData) {
      return res.status(404).json({ error: "User not found" });
    }

    if (userData.subscriptionStatus !== 'active') {
      return res.status(403).json({ error: "User account is not active" });
    }

    res.json(userData);
  } catch (error) {
    console.error("Token validation error:", error);
    res.status(500).json({ error: "Failed to validate token" });
  }
};
