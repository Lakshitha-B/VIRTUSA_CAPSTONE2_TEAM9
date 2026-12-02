import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import DocumentPreview from "./DocumentPreview";
import ErrorMessage from "./ErrorMessage";
import Notification from "./Notification";
import { formatFileSize } from "../utils/fileValidation";
import "../styles/FileList.css";

const API_URL = "http://localhost:5000/api/files";

function classifyAxiosError(err, fallbackMessage) {
  if (!err.response) {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return {
        type: "network",
        message: "No internet connection. Please check your network and try again.",
      };
    }
    return {
      type: "server",
      message: "Server is currently unavailable. Please verify the backend is running.",
    };
  }

  const status = err.response.status;
  const serverMsg =
    err.response.data?.error?.message ||
    err.response.data?.message ||
    fallbackMessage;

  if (status >= 500) {
    return { type: "server", message: serverMsg };
  }
  return { type: "error", message: serverMsg };
}

function FileList() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingFile, setDeletingFile] = useState(null);
  const [errorState, setErrorState] = useState({ type: "error", message: "" });
  const [notification, setNotification] = useState({ type: "success", message: "" });
  const [selectedFile, setSelectedFile] = useState(null);

  const loadFiles = useCallback(async (signal) => {
    const response = await axios.get(API_URL, { signal });
    const sortedFiles = [...(response.data.files || [])].sort(
      (a, b) =>
        new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
    );
    return sortedFiles;
  }, []);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const sortedFiles = await loadFiles();
      setFiles(sortedFiles);
      setErrorState({ type: "error", message: "" });
    } catch (err) {
      console.error("Error fetching files:", err);
      setErrorState(
        classifyAxiosError(err, "Unable to load documents. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, [loadFiles]);

  useEffect(() => {
    const controller = new AbortController();

    loadFiles(controller.signal)
      .then((sortedFiles) => {
        setFiles(sortedFiles);
        setErrorState({ type: "error", message: "" });
      })
      .catch((err) => {
        if (axios.isCancel(err) || err.name === "CanceledError") return;
        console.error("Error fetching files:", err);
        setErrorState(
          classifyAxiosError(err, "Unable to load documents. Please try again.")
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [loadFiles]);

  // Preview document using stored filename
  const handlePreview = (file) => {
    setSelectedFile(file);
  };

  // Download document using stored filename
  const handleDownload = (filename) => {
    window.open(
      `${API_URL}/${encodeURIComponent(filename)}/download`,
      "_blank"
    );
  };

  // Delete document using stored filename
  const handleDelete = async (filename, originalname) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${originalname || filename}"?`
    );
    if (!confirmed) return;

    setDeletingFile(filename);
    try {
      await axios.delete(`${API_URL}/${encodeURIComponent(filename)}`);

      setNotification({
        type: "success",
        message: `"${originalname || filename}" deleted successfully.`,
      });

      if (selectedFile?.filename === filename) {
        setSelectedFile(null);
      }

      await fetchFiles();
    } catch (err) {
      console.error("Delete error:", err);
      setErrorState(
        classifyAxiosError(err, "Unable to delete document. Please try again.")
      );
    } finally {
      setDeletingFile(null);
    }
  };

  return (
    <div className="documents-page">
      <div className="documents-container">
        <h1>Uploaded Documents</h1>
        <p className="documents-subtitle">
          Manage, preview, download and delete your uploaded documents.
        </p>

        {notification.message && (
          <div className="documents-feedback">
            <Notification
              type={notification.type}
              message={notification.message}
              onClose={() => setNotification({ type: "success", message: "" })}
            />
          </div>
        )}

        {errorState.message && (
          <div className="documents-feedback">
            <ErrorMessage
              type={errorState.type}
              message={errorState.message}
              onClose={() => setErrorState({ type: "error", message: "" })}
            />
          </div>
        )}

        <div className="documents-content">
          <div className="documents-header-row">
            <h2>Document Library ({files.length})</h2>
            <button
              type="button"
              className="refresh-button"
              onClick={fetchFiles}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="documents-loading" role="status">
              <span className="documents-spinner" aria-hidden="true" />
              <span>Loading documents...</span>
            </div>
          ) : errorState.message && files.length === 0 ? (
            <div className="documents-empty">
              <p>Could not load documents right now.</p>
              <button
                type="button"
                className="retry-list-button"
                onClick={fetchFiles}
              >
                Try Again
              </button>
            </div>
          ) : files.length === 0 ? (
            <p className="documents-empty">No documents uploaded yet.</p>
          ) : (
            <div className="documents-list">
              {files.map((file) => {
                const isDeleting = deletingFile === file.filename;
                return (
                  <div className="document-card" key={file.filename}>
                    <div className="document-details">
                      <h3>{file.originalname || file.filename}</h3>
                      <p>Size: {formatFileSize(file.size)}</p>
                      <p>
                        Uploaded:{" "}
                        {new Date(file.uploadDate).toLocaleString()}
                      </p>
                    </div>

                    <div className="document-actions">
                      <button
                        type="button"
                        className="preview-button"
                        onClick={() => handlePreview(file)}
                        disabled={isDeleting}
                      >
                        Preview
                      </button>

                      <button
                        type="button"
                        className="download-button"
                        onClick={() => handleDownload(file.filename)}
                        disabled={isDeleting}
                      >
                        Download
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() =>
                          handleDelete(file.filename, file.originalname)
                        }
                        disabled={isDeleting}
                      >
                        {isDeleting ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {selectedFile && (
          <DocumentPreview
            filename={selectedFile.filename}
            originalname={selectedFile.originalname}
            onClose={() => setSelectedFile(null)}
          />
        )}
      </div>
    </div>
  );
}

export default FileList;
