import React, { useState } from "react";
import "./MessageInputBox.css";

const MessageInputBox = ({ onSendMessage, isLoading }) => {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    onSendMessage(inputValue);
    setInputValue("");
  };

  return (
    <form className="message-input" onSubmit={handleSubmit}>
      <input
        type="text"
        className="message-input__field"
        placeholder="Ask a question about the active document..."
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        disabled={isLoading}
      />
      <button
        type="submit"
        className="message-input__button"
        disabled={isLoading || !inputValue.trim()}
      >
        {isLoading ? "..." : "Send"}
      </button>
    </form>
  );
};

export default MessageInputBox;
