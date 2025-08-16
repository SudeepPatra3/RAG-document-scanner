"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";

interface QAItem {
  _id: string;
  question: string;
  answer: string;
}

export default function HistoryPage() {
  const [qaList, setQaList] = useState<QAItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("/api/getQa");
        const data = await res.json();
        setQaList(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return (
    <main
      style={{
        maxWidth: 800,
        margin: "40px auto",
        fontFamily: "sans-serif",
      }}
    >
      <h2>📜 Q&A History</h2>

      {loading ? (
        <p>Loading...</p>
      ) : qaList.length === 0 ? (
        <p>No history found.</p>
      ) : (
        <div style={{ marginTop: "20px" }}>
          {qaList.map((item) => (
            <div
              key={item._id}
              style={{
                background: "#f9f9f9",
                padding: "15px",
                marginBottom: "20px",
                borderRadius: "8px",
                border: "1px solid #ddd",
              }}
            >
              <p>
                <strong>❓ Question:</strong> {item.question}
              </p>
              <div>
                <strong>💡 Answer:</strong>
                <div
                  style={{
                    marginTop: "10px",
                    background: "#fff",
                    padding: "10px",
                    borderRadius: "6px",
                    border: "1px solid #eee",
                  }}
                >
                  <ReactMarkdown>{item.answer}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
