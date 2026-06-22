import React, { useState } from "react";
import Sidebar from "./components/Sidebar/Sidebar";
import TopHeader from "./components/TopHeader/TopHeader";
import WelcomeScreen from "./components/WelcomeScreen/WelcomeScreen";
import MessageInputBox from "./components/MessageInputBox/MessageInputBox";
import "./App.css";

const App = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Auth state
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [roleInput, setRoleInput] = useState("user");
  const [authError, setAuthError] = useState("");
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setMessages([]);
    setUsernameInput("");
    setPasswordInput("");
    setAuthError("");
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!usernameInput.trim() || !passwordInput.trim()) {
      setAuthError("Vui lòng điền đầy đủ tên đăng nhập và mật khẩu.");
      return;
    }

    setIsAuthLoading(true);
    setAuthError("");

    const url = isRegisterMode 
      ? "http://localhost:5000/api/auth/register" 
      : "http://localhost:5000/api/auth/login";

    const payload = isRegisterMode
      ? { username: usernameInput, password: passwordInput, role: roleInput }
      : { username: usernameInput, password: passwordInput };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.status === "success") {
        if (isRegisterMode) {
          // Automatic login after registration
          setIsRegisterMode(false);
          setAuthError("Đăng ký thành công! Hãy đăng nhập bằng tài khoản mới.");
        } else {
          // Login success
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          setToken(data.token);
          setUser(data.user);
        }
      } else {
        setAuthError(data.detail || "Đã xảy ra lỗi. Vui lòng thử lại.");
      }
    } catch (error) {
      setAuthError("Lỗi kết nối tới Gateway. Đảm bảo cổng 5000 đang mở.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const sendMessageToGateway = async (userQuery) => {
    const userMessage = { role: "user", text: userQuery };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ query: userQuery }),
      });

      const data = await response.json();

      if (response.ok && data.status === "success") {
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: data.answer, citations: data.citations },
        ]);
      } else {
        if (response.status === 401 || response.status === 403) {
          // Token expired or invalid
          handleLogout();
          return;
        }
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text: `Error: ${data.detail || "Failed to get response."}`,
            citations: [],
          },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Failed to connect to the API Gateway. Ensure Node.js server is active.",
          citations: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Auth screen layout
  if (!token) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-card__logo-icon"></div>
          <h2 className="auth-card__title">AetherDocs AI</h2>
          <p className="auth-card__subtitle">
            Hệ thống Trợ lý ảo tra cứu tài liệu ứng dụng kiến trúc RAG
          </p>

          <form className="auth-form" onSubmit={handleAuthSubmit}>
            <div className="auth-form__group">
              <label className="auth-form__label">Tên đăng nhập</label>
              <input
                type="text"
                className="auth-form__input"
                placeholder="Nhập tên đăng nhập..."
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                disabled={isAuthLoading}
                required
              />
            </div>

            <div className="auth-form__group">
              <label className="auth-form__label">Mật khẩu</label>
              <input
                type="password"
                className="auth-form__input"
                placeholder="Nhập mật khẩu..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                disabled={isAuthLoading}
                required
              />
            </div>

            {isRegisterMode && (
              <div className="auth-form__group">
                <label className="auth-form__label">Vai trò (Role)</label>
                <select
                  className="auth-form__select"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  disabled={isAuthLoading}
                >
                  <option value="user">User thường (chỉ được chat)</option>
                  <option value="admin">Admin (được chat & upload tài liệu)</option>
                </select>
              </div>
            )}

            {authError && <div className="auth-form__error">{authError}</div>}

            <button
              type="submit"
              className="auth-form__submit-btn"
              disabled={isAuthLoading}
            >
              {isAuthLoading 
                ? "Đang xử lý..." 
                : (isRegisterMode ? "Đăng ký tài khoản" : "Đăng nhập")
              }
            </button>
          </form>

          <div className="auth-card__footer">
            <span>
              {isRegisterMode 
                ? "Đã có tài khoản? " 
                : "Chưa có tài khoản? "
              }
            </span>
            <button
              className="auth-card__toggle-btn"
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setAuthError("");
              }}
              disabled={isAuthLoading}
            >
              {isRegisterMode ? "Đăng nhập ngay" : "Đăng ký ngay"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-layout__sidebar">
        <Sidebar user={user} token={token} />
      </aside>
      <main className="dashboard-layout__content">
        <TopHeader user={user} onLogout={handleLogout} />
        <div className="chat-container">
          {messages.length === 0 ? (
            <WelcomeScreen onSuggestionClick={sendMessageToGateway} />
          ) : (
            <div className="chat-stream">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`message-bubble message-bubble--${msg.role}`}
                >
                  <div className="message-bubble__text">{msg.text}</div>
                  {msg.role === "ai" &&
                    msg.citations &&
                    msg.citations.length > 0 && (
                      <div className="message-bubble__citations">
                        <span className="message-bubble__citation-title">
                          TRÍCH DẪN NGUỒN:
                        </span>
                        {msg.citations.map((cite, i) => (
                          <div
                            key={i}
                            className="message-bubble__citation-badge"
                          >
                            📄 {cite.source} (Trang {cite.page})
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              ))}
              {isLoading && (
                <div className="message-bubble message-bubble--ai">
                  <div className="message-bubble__text">
                    Analyzing document context...
                  </div>
                </div>
              )}
            </div>
          )}
          <MessageInputBox
            onSendMessage={sendMessageToGateway}
            isLoading={isLoading}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
