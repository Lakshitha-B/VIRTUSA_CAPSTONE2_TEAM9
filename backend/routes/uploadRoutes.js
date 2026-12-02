import express from "express";
import { uploadLimiter } from "../middleware/rateLimiter.js";
import uploadMiddleware from "../middleware/uploadMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { uploadFiles } from "../controllers/uploadController.js";

const router = express.Router();

// Primary common API endpoint (Section 6 agreement) + legacy /documents/upload alias
router.post(
  "/upload",
  uploadLimiter,
  uploadMiddleware,
  validationMiddleware,
  uploadFiles
);

router.post(
  "/documents/upload",
  uploadLimiter,
  uploadMiddleware,
  validationMiddleware,
  uploadFiles
);

export default router;
