import { useState } from "react";
import FileUpload from "./components/FileUpload";
import FileList from "./components/FileList";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("upload"); // "upload" | "files"
  const [recentUploadCount, setRecentUploadCount] = useState(0);

  const handleUploadSuccess = (uploadedFiles) => {
    setRecentUploadCount((count) => count + (uploadedFiles?.length || 1));
  };

  return (
    <div className="app-shell">
      <header className="app-navbar">
        <div className="app-navbar__inner">
          <div className="app-brand">
            <span className="app-brand__icon" aria-hidden="true">🔒</span>
            <span className="app-brand__title">SecureDoc Vault</span>
          </div>

          <nav className="app-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`nav-tab ${activeTab === "upload" ? "nav-tab--active" : ""}`}
              onClick={() => setActiveTab("upload")}
            >
              Upload Documents
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === "files" ? "nav-tab--active" : ""}`}
              onClick={() => {
                setActiveTab("files");
                setRecentUploadCount(0);
              }}
            >
              Uploaded Documents
              {recentUploadCount > 0 && (
                <span className="nav-badge">{recentUploadCount}</span>
              )}
            </button>
          </nav>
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
  );
}

export default App;
