"use client";

import { useState } from "react";
import Markdown from "react-markdown";

export default function Home() {
  // -------------------------------
  // State Management
  // -------------------------------
  const [fileContent, setFileContent] = useState<string>(""); // stores the text content of uploaded file
  const [filename, setFilename] = useState<string>(""); // stores the uploaded file name
  const [uploading, setUploading] = useState(false); // tracks file upload status

  const [question, setQuestion] = useState(""); // stores user-entered question
  const [answer, setAnswer] = useState(""); // stores AI-generated answer
  const [loading, setLoading] = useState(false); // tracks if AI is processing question

  // -------------------------------
  // File Handling
  // -------------------------------

  /**
   * Handles file selection (only `.txt` in this case).
   * Reads the file as text and stores it in `fileContent`.
   */
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; // get first selected file
    if (!file) return;

    setFilename(file.name); // set filename state

    const reader = new FileReader(); // use FileReader to read file
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setFileContent(text); // store file content in state
    };
    reader.readAsText(file); // read file as plain text
  };

  /**
   * Uploads file content to the backend API (`/api/upload`).
   * Backend will chunk and embed the text into DB.
   */
  const handleUpload = async () => {
    if (!fileContent) return alert("Please select a file first.");
    setUploading(true);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: fileContent, filename }),
      });

      const data = await res.json();
      if (data.success) {
        alert(`✅ File uploaded & chunked: ${data.chunks} chunks saved.`);
      } else {
        alert("Upload failed: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // -------------------------------
  // Q&A Handling
  // -------------------------------

  /**
   * Sends user question to backend API (`/api/ask`).
   * Backend fetches relevant chunks, queries LLM, and returns answer.
   * After getting the answer, it also saves Q&A pair via `/api/saveQa`.
   */
  const handleAsk = async () => {
    if (!question.trim()) return; // do nothing if input is empty
    setLoading(true);
    setAnswer("");

    try {
      // 1. Send question to API
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      // 2. Parse response
      const data = await res.json();

      if (data.answer) {
        setAnswer(data.answer); // display answer

        // 3. Save Q&A history to DB
        await fetch("/api/saveQa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, answer: data.answer }),
        });
      } else {
        setAnswer("❌ No answer returned.");
      }
    } catch (err) {
      console.error(err);
      setAnswer("Error fetching answer.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------
  // UI Rendering
  // -------------------------------
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 space-y-8">
      
      {/* -------------------------------
          Upload Section
      ------------------------------- */}
      <div className="w-full max-w-xl p-4 border rounded-md shadow">
        <h2 className="text-lg font-bold mb-3">📄 Upload Document</h2>
        {/* File input (accepts only .txt) */}
        <input type="file" accept=".txt" onChange={handleFileChange} />
        <button
          onClick={handleUpload}
          disabled={uploading || !fileContent}
          className="ml-3 px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>
      </div>

      {/* -------------------------------
          Question Section
      ------------------------------- */}
      <div className="w-full max-w-xl p-4 border rounded-md shadow">
        <h2 className="text-lg font-bold mb-3">❓ Ask a Question</h2>
        {/* Question input textarea */}
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full p-2 border rounded"
          rows={3}
          placeholder="Type your question here..."
        />
        <button
          onClick={handleAsk}
          disabled={loading}
          className="mt-3 px-4 py-2 bg-green-600 text-white rounded disabled:opacity-50"
        >
          {loading ? "Thinking..." : "Ask"}
        </button>
      </div>

      {/* -------------------------------
          Answer Section
      ------------------------------- */}
      {answer && (
        <div className="w-full max-w-xl p-4 border rounded-md shadow bg-gray-50">
          <h2 className="text-lg font-bold mb-3">💡 Answer</h2>
          {/* Render answer with Markdown support */}
          <Markdown>{answer}</Markdown>
        </div>
      )}
    </main>
  );
}
