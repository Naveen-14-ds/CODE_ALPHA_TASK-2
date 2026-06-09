import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const FaqManager = () => {
  const [faqs, setFaqs] = useState([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const loadFaqs = async () => {
    const res = await axios.get(`${API_BASE}/faqs`);
    setFaqs(res.data);
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    await axios.post(`${API_BASE}/faqs`, { question, answer });
    setQuestion("");
    setAnswer("");
    loadFaqs();
  };

  const handleDelete = async (index) => {
    await axios.delete(`${API_BASE}/faqs`, { data: { index } });
    loadFaqs();
  };

  return (
    <div className="p-4 border rounded-lg bg-white dark:bg-gray-900 dark:border-gray-700">
      <h3 className="text-sm font-semibold mb-2">FAQ Management</h3>
      <form onSubmit={handleAdd} className="space-y-2 mb-4">
        <input
          className="w-full text-xs px-2 py-1 border rounded bg-gray-50 dark:bg-gray-800 dark:border-gray-700"
          placeholder="FAQ question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <textarea
          className="w-full text-xs px-2 py-1 border rounded bg-gray-50 dark:bg-gray-800 dark:border-gray-700"
          placeholder="FAQ answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={2}
        />
        <button
          type="submit"
          className="text-xs px-3 py-1 rounded bg-emerald-500 text-white hover:bg-emerald-600"
        >
          Add FAQ
        </button>
      </form>
      <div className="max-h-48 overflow-y-auto">
        {faqs.map((f, idx) => (
          <div
            key={idx}
            className="flex justify-between items-start text-xs border-b border-gray-100 dark:border-gray-700 py-1"
          >
            <div className="pr-2">
              <p className="font-medium">{f.question}</p>
              <p className="text-gray-600 dark:text-gray-400">{f.answer}</p>
            </div>
            <button
              onClick={() => handleDelete(idx)}
              className="text-red-500 text-xs"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FaqManager;
