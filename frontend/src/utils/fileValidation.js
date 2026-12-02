export const ALLOWED_TYPES = {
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

export const ALLOWED_EXTENSIONS_LABEL = [
  "PDF",
  "DOC",
  "DOCX",
  "PPT",
  "PPTX",
  "TXT",
  "CSV",
];
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_FILES = 5;

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "0 Bytes";
  if (bytes < 1024) return `${bytes} Bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Validates a single File object on extension, MIME type, non-empty size, and 5 MB limit.
 * Returns null if valid, or a readable error message string if invalid.
 */
export function validateFile(file) {
  if (!file || !file.name) {
    return "Invalid file selected.";
  }

  const lastDot = file.name.lastIndexOf(".");
  const extension = lastDot !== -1 ? file.name.slice(lastDot).toLowerCase() : "";
  const expectedMimes = ALLOWED_TYPES[extension];

  if (!expectedMimes) {
    return `${file.name}: Unsupported file format. Allowed formats: PDF, DOC, DOCX, PPT, PPTX, TXT, CSV.`;
  }

  if (file.type && !expectedMimes.includes(file.type)) {
    return `${file.name}: MIME type (${file.type}) does not match extension (${extension}).`;
  }

  if (file.size === 0) {
    return `${file.name}: Empty files are not allowed.`;
  }

  if (file.size > MAX_FILE_SIZE) {
    return `${file.name}: File size (${formatFileSize(file.size)}) exceeds the 5 MB limit.`;
  }

  return null;
}

/**
 * Validates an array of newly selected files against existing queued files.
 * Returns { validFiles: File[], errors: string[] }.
 */
export function validateFilesBatch(newFiles, existingFiles = []) {
  const validFiles = [];
  const errors = [];

  for (const file of newFiles) {
    const error = validateFile(file);
    if (error) {
      errors.push(error);
      continue;
    }

    const isDuplicate = existingFiles.some(
      (f) => f.name === file.name && f.size === file.size
    );
    if (isDuplicate) {
      errors.push(`${file.name}: File is already selected.`);
      continue;
    }

    if (existingFiles.length + validFiles.length >= MAX_FILES) {
      errors.push(
        `${file.name}: Maximum ${MAX_FILES} files allowed per upload.`
      );
      continue;
    }

    validFiles.push(file);
  }

  return { validFiles, errors };
}
