import { Router } from "express";
import { login, refreshToken, logout, protectedRoute, register, validateToken, getMe } from "./AuthController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshToken);
router.post("/logout", logout);

// Protected routes
router.get("/me", authenticateToken, getMe);
router.get("/validate-token", authenticateToken, validateToken);
router.get("/protected", authenticateToken, protectedRoute);

export default router;
