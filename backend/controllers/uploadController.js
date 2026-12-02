import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const METADATA_FILE = path.join(UPLOADS_DIR, "file-metadata.json");

/**
 * Upload Controller
 * Stores validated files on disk with unique UUID filenames and records
 * original filename + upload timestamp in file-metadata.json atomically.
 */
export const uploadFiles = async (req, res, next) => {
  const savedFiles = [];

  try {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });

    // Read existing metadata if present
    let metadata = {};
    try {
      const metadataContent = await fs.readFile(METADATA_FILE, "utf-8");
      metadata = JSON.parse(metadataContent);
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }

    // Persist each validated file with a unique filename
    for (const file of req.files || []) {
      const extension = path.extname(file.originalname).toLowerCase();
      const filename = `${crypto.randomUUID()}${extension}`;
      const filePath = path.join(UPLOADS_DIR, filename);
      const uploadDate = new Date().toISOString();

      await fs.writeFile(filePath, file.buffer, { flag: "wx" });

      const fileRecord = {
        filename,
        originalName: file.originalname,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        uploadDate,
      };

      savedFiles.push(fileRecord);

      metadata[filename] = {
        originalname: file.originalname,
        uploadDate,
      };
    }

    // Atomic metadata write via temporary file
    const tempMetadataFile = `${METADATA_FILE}.${crypto.randomUUID()}.tmp`;
    try {
      await fs.writeFile(
        tempMetadataFile,
        JSON.stringify(metadata, null, 2),
        "utf-8"
      );
      await fs.rename(tempMetadataFile, METADATA_FILE);
    } catch (error) {
      await fs.unlink(tempMetadataFile).catch(() => {});
      throw error;
    }

    return res.status(200).json({
      success: true,
      message:
        savedFiles.length === 1
          ? "File uploaded successfully"
          : `${savedFiles.length} files uploaded successfully`,
      file: savedFiles[0],
      files: savedFiles,
    });
  } catch (error) {
    // Rollback newly written files if saving metadata fails
    await Promise.all(
      savedFiles.map((file) =>
        fs.unlink(path.join(UPLOADS_DIR, file.filename)).catch(() => {})
      )
    );

    next(error);
  }
};
