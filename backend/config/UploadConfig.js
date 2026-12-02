import multer from "multer";
import path from "node:path";

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_FILES = 5;

export const allowedTypes = {
  ".pdf": ["application/pdf"],
  ".doc": ["application/msword"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  ".ppt": ["application/vnd.ms-powerpoint"],
  ".pptx": [
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  ".txt": ["text/plain"],
  ".csv": ["text/csv", "application/vnd.ms-excel", "text/plain"],
};

const ALLOWED_LABEL = "PDF, DOC, DOCX, PPT, PPTX, TXT, CSV";

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const expectedMimeTypes = allowedTypes[extension];

  if (!expectedMimeTypes) {
    const error = new Error(
      `Unsupported file extension. Allowed formats: ${ALLOWED_LABEL}.`
    );
    error.statusCode = 415;
    return callback(error);
  }

  if (file.mimetype && !expectedMimeTypes.includes(file.mimetype)) {
    const error = new Error("File extension and MIME type do not match.");
    error.statusCode = 415;
    return callback(error);
  }

  callback(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
});
