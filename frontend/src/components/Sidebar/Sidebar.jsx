import React, { useState } from "react";
import "./Sidebar.css";

const Sidebar = ({ user, token }) => {
  const [uploadStatus, setUploadStatus] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setUploadStatus("Lỗi: Chỉ nhận file PDF");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    setUploadStatus("Đang tải tệp lên...");

    try {
      const response = await fetch("http://localhost:5000/api/documents/upload", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok && data.status === "success") {
        setUploadStatus("Tải lên xong! Đang phân tích...");
        // Simulated progress update for ingestion pipeline
        setTimeout(() => {
          setUploadStatus("Đã nạp vector thành công!");
          // Reset status after a delay
          setTimeout(() => setUploadStatus(""), 4000);
        }, 5000);
      } else {
        setUploadStatus(`Lỗi: ${data.detail || "Không thể nạp tệp."}`);
      }
    } catch (error) {
      setUploadStatus("Lỗi kết nối API Gateway.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__logo-icon"></div>
        <span className="sidebar__brand-name">AetherDocs</span>
      </div>

      <div className="sidebar__nav">
        {user && user.role === "admin" && (
          <div className="sidebar__section sidebar__section--admin">
            <span className="sidebar__section-title" style={{ color: "var(--accent-green)", fontWeight: "600" }}>
              ADMIN PORTAL
            </span>
            <div className="sidebar__upload-box">
              <label className="sidebar__upload-label">
                <span>📁 Tải lên tài liệu PDF</span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  style={{ display: "none" }}
                />
              </label>
              {uploadStatus && (
                <div className={`sidebar__upload-status ${uploadStatus.includes("Lỗi") || uploadStatus.includes("thất bại") ? "sidebar__upload-status--error" : ""}`}>
                  {uploadStatus}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="sidebar__section">
          <span className="sidebar__section-title">GET STARTED</span>
          <ul className="sidebar__list">
            <li className="sidebar__item sidebar__item--active">Welcome</li>
            <li className="sidebar__item">Search</li>
            <li className="sidebar__item">Manage Plans</li>
            <li className="sidebar__item">Updates & FAQ</li>
            <li className="sidebar__item">Settings</li>
          </ul>
        </div>

        <div className="sidebar__section">
          <span className="sidebar__section-title">AI TOOLS</span>
          <ul className="sidebar__list">
            <li className="sidebar__item">AI Community</li>
            <li className="sidebar__item">AI Images</li>
            <li className="sidebar__item">AI Development</li>
          </ul>
        </div>

        <div className="sidebar__section">
          <span className="sidebar__section-title">CHAT LIST</span>
          <div className="sidebar__accordion">
            <div className="sidebar__accordion-header">Prompt History</div>
            <ul className="sidebar__list">
              <li className="sidebar__item sidebar__item--chat">
                Lam the nao de lay access token...
              </li>
              <li className="sidebar__item sidebar__item--chat">
                Lam the nao de lay access token...
              </li>
              <li className="sidebar__item sidebar__item--chat">
                Lam the nao de lay access token...
              </li>
            </ul>
            <button className="sidebar__load-more">Load More</button>
          </div>
        </div>
      </div>

      <div className="sidebar__footer">
        <div className="sidebar__upgrade-card">
          <div className="sidebar__upgrade-header">
            <span className="sidebar__upgrade-title">
              Unlock Premium Features
            </span>
          </div>
          <p className="sidebar__upgrade-text">
            Upgrade to our premium plan to access a world of advanced features
            and enhance your chat experience with AI.
          </p>
          <button className="sidebar__upgrade-button">Upgrade to Pro</button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
