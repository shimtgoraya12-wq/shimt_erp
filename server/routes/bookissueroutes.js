import express from "express";
import librarianAuth from "../middlewares/librarianauth.js";
import studentAuth from "../middlewares/studentauth.js";
import {
  issueBook,
  getIssuedBooks,
  markAsReturned,
  getMyBooks,
  getLibrarianStats
} from "../controllers/bookissue.js";

const router = express.Router();

router.post("/issue", librarianAuth, issueBook);
router.get("/all", librarianAuth, getIssuedBooks);
router.patch("/:id/return", librarianAuth, markAsReturned);

router.get("/my", studentAuth, getMyBooks);

router.get("/stats", librarianAuth, getLibrarianStats);

export default router;
