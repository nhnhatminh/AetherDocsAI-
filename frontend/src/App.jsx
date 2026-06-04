import React, { useState } from "react";
import Sidebar from "./components/Sidebar/Sidebar";
import TopHeader from "./components/TopHeader/TopHeader";
import WelcomeScreen from "./components/WelcomeScreen/WelcomeScreen";
import MessageInputBox from "./components/MessageInputBox/MessageInputBox";
import "./App.css";

const App = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessageToGateway = async (userQuery) => {
    const userMessage = { role: "user", text: userQuery };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userQuery }),
      });

      const data = await response.json();

      if (response.ok && data.status === "success") {
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: data.answer, citations: data.citations },
        ]);
      } else {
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

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-layout__sidebar">
        <Sidebar />
      </aside>
      <main className="dashboard-layout__content">
        <TopHeader />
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
