import express from "express";
import { login, forgotPassword, resetPassword, signup } from "../controllers/authController.js";

const authRouter = express.Router();

authRouter.post("/login", login);
authRouter.post("/reset-password", resetPassword);
authRouter.post("/forgot-password", forgotPassword);
authRouter.post("/signup", signup);

export default authRouter;
