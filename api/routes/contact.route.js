import express from "express";
import {
  reportBug,
  collaborateInterest,
} from "../controllers/contact.controller.js";

const router = express.Router();

// Route to report a bug
router.post("/report-bug", reportBug);

// Route to express collaboration interest
router.post("/collaborate", collaborateInterest);

export default router;
