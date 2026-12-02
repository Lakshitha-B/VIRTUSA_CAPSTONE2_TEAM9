import {
  ALLOWED_EXTENSIONS_LABEL,
  MAX_FILES,
  formatFileSize,
} from "../utils/fileValidation";
import "../styles/FileValidation.css";

/**
 * FileValidation Component
 * Displays allowed file rules, validation error messages, and validated file metadata.
 */
function FileValidation({
  selectedFiles = [],
  validationErrors = [],
  onClearErrors,
}) {
  return (
    <div className="validation-section">
      {/* Allowed Formats & Limits Banner */}
      <div className="validation-rules" aria-label="Upload restrictions">
        <div className="validation-formats">
          <span className="validation-label">Allowed formats:</span>
          {ALLOWED_EXTENSIONS_LABEL.map((ext) => (
            <span className="format-badge" key={ext}>
              {ext}
            </span>
          ))}
        </div>
        <span className="validation-limit">
          Max 5 MB per file &bull; Up to {MAX_FILES} files
        </span>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="validation-message validation-message--error" role="alert">
          <div className="validation-message__header">
            <strong>File Validation Failed</strong>
            {onClearErrors && (
              <button
                type="button"
                className="validation-message__close"
                onClick={onClearErrors}
                aria-label="Clear validation errors"
              >
                ✕
              </button>
            )}
          </div>
          <ul className="validation-error-list">
            {validationErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Selected Valid File Metadata */}
      {selectedFiles.length > 0 && (
        <div className="validation-summary">
          <span className="validation-badge-ok">
            ✓ {selectedFiles.length} valid{" "}
            {selectedFiles.length === 1 ? "file" : "files"} ready (Total:{" "}
            {formatFileSize(
              selectedFiles.reduce((sum, file) => sum + file.size, 0)
            )}
            )
          </span>
        </div>
      )}
    </div>
  );
}

export default FileValidation;
