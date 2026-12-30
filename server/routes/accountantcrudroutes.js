import express from "express";
import {
  createAccountant,
  getAllAccountants,
  getAccountantById,
} from "../controllers/accountantcrud.js";
import adminAuth from "../middlewares/adminauth.js";
const router = express.Router();

router.post("/create", adminAuth, createAccountant);

router.get("/getaccountants", adminAuth, getAllAccountants);

router.get("/:id", getAccountantById);

export default router;
