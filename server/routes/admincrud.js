import express from "express";
import { createadmin } from "../controllers/admincrud.js";

const router = express.Router();

router.post("/createadmin", createadmin);

export default router;