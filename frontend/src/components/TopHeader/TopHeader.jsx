import React from "react";
import "./TopHeader.css";

const TopHeader = ({ user, onLogout }) => {
  return (
    <header className="top-header">
      <div className="top-header__document-info">
        <div className="top-header__document-icon"></div>
        <span className="top-header__document-name">
          TÀI LIỆU HƯỚNG DẪN SỬ DỤNG PUBLIC API.pdf
        </span>
        <span className="top-header__document-badge">353 Chunks Active</span>
      </div>
      {user && (
        <div className="top-header__actions">
          <div className="top-header__user-info">
            <span className="top-header__username">{user.username}</span>
            <span className="top-header__role">({user.role})</span>
          </div>
          <button className="top-header__logout-btn" onClick={onLogout} title="Đăng xuất">
            Đăng xuất
          </button>
        </div>
      )}
    </header>
  );
};

export default TopHeader;
