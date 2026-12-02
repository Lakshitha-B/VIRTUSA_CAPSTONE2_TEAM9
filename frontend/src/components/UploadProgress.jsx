import { formatFileSize } from "../utils/fileValidation";
import "../styles/UploadProgress.css";

/**
 * UploadProgress Component
 * Displays upload file info, progress bar, percentage, status messages,
 * cancel action (during upload), and retry action (when failed/interrupted).
 *
 * Props:
 *   files        — Array of File objects being uploaded
 *   progress     — Number 0-100
 *   status       — "idle" | "uploading" | "completed" | "failed" | "interrupted"
 *   errorMessage — Optional failure reason
 *   onRetry      — Callback to retry a failed/interrupted upload
 *   onCancel     — Callback to cancel an active upload
 */
function UploadProgress({
  files = [],
  progress = 0,
  status = "idle",
  errorMessage = "",
  onRetry,
  onCancel,
}) {
  if (status === "idle") return null;

  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  const fileNames =
    files.length === 1
      ? files[0].name
      : files.length > 1
        ? `${files[0].name} (+${files.length - 1} more)`
        : "Document upload";

  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));

  const statusText = {
    uploading:
      clampedProgress < 100
        ? `Uploading... ${clampedProgress}%`
        : "Validating & saving on server...",
    completed: "Upload completed successfully!",
    failed: errorMessage || "Upload failed. Please try again.",
    interrupted:
      errorMessage || "Upload was interrupted. Check connection and retry.",
  }[status];

  return (
    <div
      className={`upload-progress-card upload-progress--${status}`}
      role="region"
      aria-label="Upload progress"
    >
      {/* File Info Header */}
      <div className="upload-progress__header">
        <div className="upload-progress__file-info">
          <span className="upload-progress__filename" title={fileNames}>
            📄 {fileNames}
          </span>
          {files.length > 0 && (
            <span className="upload-progress__filesize">
              {formatFileSize(totalSize)}
            </span>
          )}
        </div>
        <span className="upload-progress__percentage">{clampedProgress}%</span>
      </div>

      {/* Progress Bar */}
      <div
        className="progress-bar"
        role="progressbar"
        aria-valuenow={clampedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`progress-bar__fill progress-bar__fill--${status}`}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>

      {/* Status & Controls */}
      <div className="upload-progress__footer">
        <span className={`upload-progress__status status--${status}`}>
          {status === "uploading" && <span className="spinner" aria-hidden="true" />}
          {status === "completed" && "✅ "}
          {(status === "failed" || status === "interrupted") && "❌ "}
          {statusText}
        </span>

        <div className="upload-progress__actions">
          {status === "uploading" && onCancel && (
            <button
              type="button"
              className="progress-btn progress-btn--cancel"
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
          {(status === "failed" || status === "interrupted") && onRetry && (
            <button
              type="button"
              className="progress-btn progress-btn--retry"
              onClick={onRetry}
            >
              ↻ Retry Upload
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default UploadProgress;
