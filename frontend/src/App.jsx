
import { useState } from "react";
import FileUpload from "./components/FileUpload";
import FileList from "./components/FileList";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("upload");
  const [recentUploadCount, setRecentUploadCount] = useState(0);

  const handleUploadSuccess = (uploadedFiles) => {
    setRecentUploadCount((count) => count + (uploadedFiles?.length || 1));
  };

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-brand">
          <div className="app-brand__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.8 20 6v5.2c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6l8-3.2Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="m8.8 11.8 2.1 2.1 4.5-4.6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="app-brand__text">
            <span className="app-brand__title">SecureDoc</span>
            <span className="app-brand__subtitle">VAULT</span>
          </div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="app-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`sidebar-nav__item ${
              activeTab === "upload" ? "sidebar-nav__item--active" : ""
            }`}
            onClick={() => setActiveTab("upload")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 15v4h14v-4" />
            </svg>
            <span>Upload documents</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav__item ${
              activeTab === "files" ? "sidebar-nav__item--active" : ""
            }`}
            onClick={() => {
              setActiveTab("files");
              setRecentUploadCount(0);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 3.8h8l4 4V20H6V3.8Z" />
              <path d="M14 3.8v4h4M9 12h6M9 15.5h6" />
            </svg>
            <span>My documents</span>
            {recentUploadCount > 0 && (
              <span className="nav-badge">{recentUploadCount}</span>
            )}
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="security-card">
            <div className="security-card__icon">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M7 10V7a5 5 0 0 1 10 0v3m-11 0h12v10H6V10Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <strong>Secure workspace</strong>
              <span>Your files stay protected</span>
            </div>
          </div>
          <div className="sidebar-version">SECUREDOC VAULT · 1.0</div>
        </div>
      </aside>

      <div className="app-workspace">
        <header className="app-topbar">
          <div className="topbar-context">
            <span className="topbar-eyebrow">SECURE DOCUMENT MANAGEMENT</span>
            <span className="topbar-title">
              {activeTab === "upload" ? "Upload center" : "Document library"}
            </span>
          </div>
          <div className="topbar-status">
            <span className="status-dot" />
            System ready
          </div>
        </header>

        <main className="app-main">
          {activeTab === "upload" ? (
            <FileUpload onUploadSuccess={handleUploadSuccess} />
          ) : (
            <FileList />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
