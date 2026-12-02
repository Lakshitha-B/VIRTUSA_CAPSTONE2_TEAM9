import "../styles/DocumentPreview.css";

const API_URL = "http://localhost:5000/api/files";

function DocumentPreview({ filename, originalname, onClose }) {
  const fileUrl = `${API_URL}/${encodeURIComponent(filename)}`;
  const downloadUrl = `${fileUrl}/download`;

  const isInlineEmbed = /\.(pdf|txt|csv)$/i.test(filename);
  const isImage = /\.(png|jpg|jpeg|gif|webp)$/i.test(filename);

  return (
    <div className="preview-overlay" role="dialog" aria-modal="true" aria-label="Document preview">
      <div className="preview-container">
        <div className="preview-header">
          <h2>{originalname || filename}</h2>

          <button
            type="button"
            className="close-preview"
            onClick={onClose}
            aria-label="Close preview"
          >
            Close
          </button>
        </div>

        <div className="preview-content">
          {isInlineEmbed ? (
            <iframe
              src={fileUrl}
              title={`Preview of ${originalname || filename}`}
              className="pdf-preview"
            />
          ) : isImage ? (
            <img
              src={fileUrl}
              alt={originalname || filename}
              className="image-preview"
            />
          ) : (
            <div className="preview-unsupported">
              <p>
                Inline browser preview is not supported for this Office document format.
              </p>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="preview-download-link"
              >
                Download File to View
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DocumentPreview;
