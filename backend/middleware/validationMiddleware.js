import path from "node:path";
import { fileTypeFromBuffer } from "file-type";

import {
  allowedTypes,
  MAX_FILE_SIZE,
  MAX_FILES,
} from "../config/uploadConfig.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const isPlainTextBuffer = (buffer) => {
  if (buffer.includes(0x00)) return false;
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    return true;
  } catch {
    return false;
  }
};

const verifyFileSignature = async (extension, buffer) => {
  // Plain text formats (.txt, .csv) have no binary magic bytes
  if (extension === ".txt" || extension === ".csv") {
    const detectedBinary = await fileTypeFromBuffer(buffer);
    if (detectedBinary) {
      return false;
    }
    return isPlainTextBuffer(buffer);
  }

  // PDF signature
  if (extension === ".pdf") {
    if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
      return true;
    }
    const detected = await fileTypeFromBuffer(buffer);
    return detected?.ext === "pdf";
  }

  const detected = await fileTypeFromBuffer(buffer);
  if (!detected) return false;

  // Legacy Office (.doc, .ppt) uses OLE2 Compound File Binary (cfb)
  if (extension === ".doc" || extension === ".ppt") {
    return (
      detected.ext === "cfb" ||
      detected.ext === extension.slice(1)
    );
  }

  // Modern Office Open XML (.docx, .pptx) uses ZIP container
  if (extension === ".docx") {
    return detected.ext === "docx" || detected.ext === "zip";
  }

  if (extension === ".pptx") {
    return detected.ext === "pptx" || detected.ext === "zip";
  }

  return false;
};

const validationMiddleware = async (req, res, next) => {
  try {
    const files = Array.isArray(req.files)
      ? req.files
      : req.file
        ? [req.file]
        : [];

    if (files.length === 0) {
      throw createError("No files were uploaded.", 400);
    }

    if (files.length > MAX_FILES) {
      throw createError(`Maximum ${MAX_FILES} files are allowed.`, 400);
    }

    // Validate all files before continuing.
    for (const file of files) {
      if (!file.buffer || file.size === 0) {
        throw createError(`${file.originalname}: Empty or corrupted file.`, 400);
      }

      if (file.size > MAX_FILE_SIZE) {
        throw createError(
          `${file.originalname}: File size exceeds 5 MB limit.`,
          413
        );
      }

      const extension = path.extname(file.originalname).toLowerCase();
      const expectedMimeTypes = allowedTypes[extension];

      if (!expectedMimeTypes) {
        throw createError(
          `${file.originalname}: Unsupported file extension. Allowed: PDF, DOC, DOCX, PPT, PPTX, TXT, CSV.`,
          415
        );
      }

      if (file.mimetype && !expectedMimeTypes.includes(file.mimetype)) {
        throw createError(`${file.originalname}: MIME type mismatch.`, 415);
      }

      const isSignatureValid = await verifyFileSignature(extension, file.buffer);
      if (!isSignatureValid) {
        throw createError(
          `${file.originalname}: File content does not match its extension or is corrupted.`,
          415
        );
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

export default validationMiddleware;
