import React from "react";
import "./WelcomeScreen.css";

const WelcomeScreen = ({ onSuggestionClick }) => {
  const suggestions = [
    "Lam the nao de lay access token dang nhap vao he thong?",
    "API lấy thông tin Access Token sử dụng phương thức và URL nào?",
    "Các tham số bắt buộc trong Request của Public API là gì?",
    "Làm thế nào để cấu hình scopes cho PublicApi?",
  ];

  return (
    <div className="welcome-screen">
      <div className="welcome-screen__hero">
        <h2 className="welcome-screen__title">
          AI Document Assistant{" "}
          <span className="welcome-screen__title--highlight">
            is ready to analyze your file. Ask anything!
          </span>{" "}
          📚
        </h2>
      </div>

      <div className="welcome-screen__grid">
        {suggestions.map((query, index) => (
          <div
            key={index}
            className="welcome-screen__card"
            onClick={() => onSuggestionClick(query)}
          >
            <p className="welcome-screen__card-text">{query}</p>
            <div className="welcome-screen__card-arrow"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WelcomeScreen;
