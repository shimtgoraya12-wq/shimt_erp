import express from "express";
import { login } from "../controllers/authlogin.js";
import loginRateLimit from "../middlewares/loginratelimit.js";
const router = express.Router();

router.post("/login", loginRateLimit, login);

export default router;
