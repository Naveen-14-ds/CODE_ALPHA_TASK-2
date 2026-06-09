import React, { useEffect, useState } from "react";
import ChatWindow from "./components/ChatWindow";
import FaqManager from "./components/FaqManager";
import { FaMoon, FaSun } from "react-icons/fa";

const App = () => {
  const [darkMode, setDarkMode] = useState(
    window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex items-center justify-center px-3 py-4">
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 h-[520px] rounded-2xl shadow-lg bg-white dark:bg-gray-900 overflow-hidden flex flex-col">
          <ChatWindow darkMode={darkMode} />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-white dark:bg-gray-900 shadow">
            <div>
              <h1 className="text-sm font-semibold">FAQ Chatbot</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                TF‑IDF + Cosine Similarity with GPT fallback.
              </p>
            </div>
            <button
              onClick={() => setDarkMode((v) => !v)}
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-800"
            >
              {darkMode ? (
                <FaSun className="text-yellow-400" />
              ) : (
                <FaMoon className="text-gray-700" />
              )}
            </button>
          </div>

          <FaqManager />

          <div className="p-3 rounded-lg bg-white dark:bg-gray-900 shadow text-xs">
            <p className="font-semibold mb-1">How it works</p>
            <ul className="list-disc list-inside space-y-1">
              <li>We preprocess your question with NLP.</li>
              <li>We compute TF‑IDF vectors and cosine similarity.</li>
              <li>
                If similarity is below 0.4, we show a fallback or GPT answer.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
