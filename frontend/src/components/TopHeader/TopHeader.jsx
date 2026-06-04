import React from "react";
import "./TopHeader.css";

const TopHeader = () => {
  return (
    <header className="top-header">
      <div className="top-header__document-info">
        <div className="top-header__document-icon"></div>
        <span className="top-header__document-name">
          TÀI LIỆU HƯỚNG DẪN SỬ DỤNG PUBLIC API.pdf
        </span>
        <span className="top-header__document-badge">353 Chunks Active</span>
      </div>
      <div className="top-header__actions">
        <div className="top-header__avatar"></div>
      </div>
    </header>
  );
};

export default TopHeader;
