import express from "express";
import { googleAuth, logout } from "../controllers/auth.controller.js";

const authRouter = express.Router();

// POST /api/auth/google - Sign in or register with Google profile details
authRouter.post("/google", googleAuth);

// GET /api/auth/logout - Clear the JWT authentication cookie
authRouter.get("/logout", logout);

export default authRouter;
