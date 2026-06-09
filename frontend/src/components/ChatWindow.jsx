import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import { FaTrashAlt, FaSpinner } from "react-icons/fa";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const ChatWindow = ({ darkMode }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);

  const handleSend = async (text) => {
    const userMsg = { from: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setTyping(true);
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/chat`, {
        message: text,
      });
      const { answer, similarity, used_gpt } = res.data;
      const botMsg = {
        from: "bot",
        text: answer,
        similarity,
        usedGPT: used_gpt,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const botMsg = {
        from: "bot",
        text: "Error contacting server. Please try again later.",
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setTyping(false);
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
  };

  const handleExportPDF = async () => {
    try {
      const response = await axios.get(`${API_BASE}/history/export`, {
        responseType: "blob",
      });
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "chat-history.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert("Failed to export PDF");
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700">
        <div>
          <h2 className="text-sm font-semibold">
            FAQ Chatbot {darkMode ? "(Dark)" : "(Light)"}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Ask a question in natural language to find the best matching FAQ.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="text-xs px-2 py-1 rounded bg-sky-500 text-white hover:bg-sky-600"
          >
            Export PDF
          </button>
          <button
            onClick={handleClear}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <FaTrashAlt className="text-gray-500" size={14} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-3 py-3 bg-gray-50 dark:bg-gray-900"
      >
        {messages.length === 0 && (
          <p className="text-xs text-center text-gray-400 mt-4">
            Start the conversation by asking a question.
          </p>
        )}
        {messages.map((m, idx) => (
          <MessageBubble key={idx} {...m} />
        ))}
        {typing && (
          <div className="flex items-center text-xs text-gray-500 mt-2">
            <FaSpinner className="animate-spin mr-1" />
            Bot is typing...
          </div>
        )}
      </div>

      <ChatInput onSend={handleSend} loading={loading} />
    </div>
  );
};

export default ChatWindow;
