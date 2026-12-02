import { MAX_FILES, upload } from "../config/uploadConfig.js";

// Accept both "file" (single/multi) and "files" (multi-file UI) field names
const multerUpload = upload.fields([
  { name: "files", maxCount: MAX_FILES },
  { name: "file", maxCount: MAX_FILES },
]);

/**
 * Multer Upload Middleware
 * Parses multipart/form-data into memory buffers, normalizes req.files to a
 * flat array, and forwards Multer/validation errors to errorMiddleware.
 */
const uploadMiddleware = (req, res, next) => {
  multerUpload(req, res, (error) => {
    if (error) {
      if (error.code === "LIMIT_FILE_SIZE") {
        error.statusCode = 413;
        error.message = "File size exceeds 5 MB limit.";
      } else if (error.code === "LIMIT_FILE_COUNT") {
        error.statusCode = 400;
        error.message = `Maximum ${MAX_FILES} files can be uploaded per request.`;
      } else if (error.code === "LIMIT_UNEXPECTED_FILE") {
        error.statusCode = 400;
        error.message = "Unexpected upload field. Use 'file' or 'files'.";
      } else if (!error.statusCode) {
        error.statusCode = 400;
      }

      return next(error);
    }

    // Flatten req.files object ({ files: [...], file: [...] }) into a single array
    const filesFromPlural = Array.isArray(req.files?.files) ? req.files.files : [];
    const filesFromSingular = Array.isArray(req.files?.file) ? req.files.file : [];
    const normalizedFiles = [...filesFromPlural, ...filesFromSingular];

    if (normalizedFiles.length === 0) {
      const missingError = new Error("No file selected. Please attach a file to upload.");
      missingError.statusCode = 400;
      return next(missingError);
    }

    if (normalizedFiles.length > MAX_FILES) {
      const countError = new Error(`Maximum ${MAX_FILES} files are allowed per upload.`);
      countError.statusCode = 400;
      return next(countError);
    }

    req.files = normalizedFiles;
    next();
  });
};

export default uploadMiddleware;
