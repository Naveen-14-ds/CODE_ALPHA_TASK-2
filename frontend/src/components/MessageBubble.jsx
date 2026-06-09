import React from "react";

const MessageBubble = ({ from, text, similarity, usedGPT }) => {
  const isUser = from === "user";
  return (
    <div className={`mb-3 flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-3xl p-3 shadow-sm ${
          isUser
            ? "bg-emerald-500 text-white"
            : "bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100"
        }`}
      >
        <p className="text-sm whitespace-pre-line">{text}</p>
        {!isUser && similarity != null && (
          <p className="mt-2 text-[10px] text-gray-500 dark:text-gray-400">
            Similarity: {(similarity * 100).toFixed(0)}% {usedGPT ? "(GPT fallback)" : ""}
          </p>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
