import { useState, useRef } from "react";
import axios from "axios";
import FileValidation from "./FileValidation";
import {
  MAX_FILES,
  formatFileSize,
  validateFilesBatch,
} from "../utils/fileValidation";
import UploadProgress from "./UploadProgress";
import ErrorMessage from "./ErrorMessage";
import Notification from "./Notification";
import "../styles/FileUpload.css";

const UPLOAD_ENDPOINT = "http://localhost:5000/api/upload";

function FileUpload({ onUploadSuccess }) {
  const [files, setFiles] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  // Upload progress state (Member 4)
  const [uploadStatus, setUploadStatus] = useState("idle"); // idle | uploading | completed | failed | interrupted
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadFilesSnapshot, setUploadFilesSnapshot] = useState([]);

  // Notification & Error feedback state (Member 1)
  const [errorState, setErrorState] = useState({ type: "error", message: "" });
  const [notification, setNotification] = useState({ type: "success", message: "" });

  const fileInputRef = useRef(null);
  const abortControllerRef = useRef(null);

  const isUploading = uploadStatus === "uploading";

  // Open file explorer
  const handleBrowse = () => {
    fileInputRef.current?.click();
  };

  // Validate and stage selected files (shared by Browse and Drag & Drop)
  const handleSelectedFiles = (selectedFiles) => {
    setErrorState({ type: "error", message: "" });
    setNotification({ type: "success", message: "" });

    if (uploadStatus === "completed" || uploadStatus === "failed" || uploadStatus === "interrupted") {
      setUploadStatus("idle");
      setUploadProgress(0);
    }

    const { validFiles, errors } = validateFilesBatch(selectedFiles, files);
    setValidationErrors(errors);

    if (validFiles.length > 0) {
      setFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    handleSelectedFiles(selectedFiles);
    event.target.value = "";
  };

  const handleRemove = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setValidationErrors([]);
  };

  // Perform upload via Axios with progress tracking & abort support
  const executeUpload = async (filesToUpload) => {
    if (!filesToUpload || filesToUpload.length === 0) {
      setErrorState({
        type: "warning",
        message: "Please select at least one valid file before uploading.",
      });
      return;
    }

    setErrorState({ type: "error", message: "" });
    setNotification({ type: "success", message: "" });
    setValidationErrors([]);
    setUploadFilesSnapshot(filesToUpload);
    setUploadStatus("uploading");
    setUploadProgress(0);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const formData = new FormData();
      filesToUpload.forEach((file) => {
        formData.append("files", file);
      });

      const response = await axios.post(UPLOAD_ENDPOINT, formData, {
        signal: controller.signal,
        onUploadProgress: (event) => {
          if (event.total) {
            const percentage = Math.round((event.loaded * 100) / event.total);
            setUploadProgress(percentage);
          }
        },
      });

      const data = response.data;
      if (!data?.success) {
        throw new Error(data?.error?.message || data?.message || "Upload failed.");
      }

      setUploadProgress(100);
      setUploadStatus("completed");
      setFiles([]);
      setNotification({
        type: "success",
        message: data.message || "File uploaded successfully!",
      });

      onUploadSuccess?.(data.files || [data.file]);
    } catch (err) {
      if (axios.isCancel(err) || err.name === "CanceledError") {
        setUploadStatus("interrupted");
        setErrorState({
          type: "warning",
          message: "Upload was cancelled/interrupted. You can retry anytime.",
        });
        return;
      }

      setUploadStatus("failed");

      if (!err.response) {
        if (typeof navigator !== "undefined" && !navigator.onLine) {
          setErrorState({
            type: "network",
            message: "Network connection lost. Please check your internet and retry.",
          });
        } else {
          setErrorState({
            type: "server",
            message: "Server is unavailable. Please ensure the backend server is running.",
          });
        }
        return;
      }

      const status = err.response.status;
      const backendMessage =
        err.response.data?.error?.message ||
        err.response.data?.message ||
        "File upload failed.";

      if (status === 429) {
        setErrorState({
          type: "warning",
          message: backendMessage,
        });
      } else if (status >= 500) {
        setErrorState({
          type: "server",
          message: backendMessage,
        });
      } else {
        setErrorState({
          type: "error",
          message: backendMessage,
        });
      }
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleUpload = () => {
    executeUpload(files);
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
  };

  const handleRetryUpload = () => {
    const targetFiles = files.length > 0 ? files : uploadFilesSnapshot;
    executeUpload(targetFiles);
  };

  // Drag and drop handlers
  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    const droppedFiles = Array.from(event.dataTransfer.files || []);
    handleSelectedFiles(droppedFiles);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!isUploading) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  return (
    <div className="upload-page">
      <div className="upload-container">
        <h1>Secure Document Upload</h1>
        <p>Select or drag and drop your documents to validate and upload</p>

        {/* Success / Info Notification */}
        {notification.message && (
          <Notification
            type={notification.type}
            message={notification.message}
            onClose={() => setNotification({ type: "success", message: "" })}
          />
        )}

        {/* API / Network / Server Error */}
        {errorState.message && (
          <ErrorMessage
            type={errorState.type}
            message={errorState.message}
            onClose={() => setErrorState({ type: "error", message: "" })}
          />
        )}

        {/* Drag and Drop Area */}
        <div
          className={`drop-area ${isDragging ? "drop-area--active" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="upload-icon">📤</div>
          <h3>Drag & Drop Your Files Here</h3>
          <p>or</p>

          <button
            className="browse-button"
            onClick={handleBrowse}
            type="button"
            disabled={isUploading}
          >
            Browse Files
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.csv,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,text/csv"
            multiple
            hidden
          />

          <p className="file-info">
            PDF, DOC, DOCX, PPT, PPTX, TXT, CSV &bull; Max 5 MB per file &bull; Max {MAX_FILES} files
          </p>
        </div>

        {/* Member 2: Validation Rules, Errors, and Selected Summary */}
        <FileValidation
          selectedFiles={files}
          validationErrors={validationErrors}
          onClearErrors={() => setValidationErrors([])}
        />

        {/* Selected Files List */}
        {files.length > 0 && (
          <div className="file-list">
            <h3>
              Selected Files ({files.length}/{MAX_FILES})
            </h3>

            {files.map((file, index) => (
              <div className="file-item" key={`${file.name}-${index}`}>
                <div className="file-item__meta">
                  <span className="file-item__name">📄 {file.name}</span>
                  <span className="file-item__size">
                    {formatFileSize(file.size)} &bull; {file.type || "unknown"}
                  </span>
                </div>

                <button
                  className="remove-button"
                  onClick={() => handleRemove(index)}
                  type="button"
                  title="Remove file"
                  aria-label={`Remove ${file.name}`}
                  disabled={isUploading}
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Member 4: Upload Progress Bar & Retry */}
        <UploadProgress
          files={uploadFilesSnapshot}
          progress={uploadProgress}
          status={uploadStatus}
          errorMessage={errorState.message}
          onCancel={handleCancelUpload}
          onRetry={handleRetryUpload}
        />

        {/* Upload Button */}
        <button
          className="upload-button"
          onClick={handleUpload}
          disabled={files.length === 0 || isUploading}
          type="button"
        >
          {isUploading ? "Uploading..." : "Upload Files"}
        </button>
      </div>
    </div>
  );
}

export default FileUpload;
