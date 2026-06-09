import React, { useState } from "react";
import { FaPaperPlane } from "react-icons/fa";

const ChatInput = ({ onSend, loading }) => {
  const [value, setValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || loading) return;
    onSend(trimmed);
    setValue("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 p-2 border-t border-gray-200 dark:border-gray-700"
    >
      <input
        type="text"
        className="flex-1 rounded-full px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        placeholder="Ask a question..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button
        type="submit"
        disabled={loading}
        className="flex items-center justify-center rounded-full bg-emerald-500 hover:bg-emerald-600 text-white p-2 transition disabled:opacity-60"
      >
        <FaPaperPlane size={16} />
      </button>
    </form>
  );
};

export default ChatInput;
