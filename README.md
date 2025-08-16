# 📘 Gemini RAG Notepad

A simple **Retrieval-Augmented Generation (RAG)** demo using **Next.js**, **Google Gemini**, and **MongoDB Atlas Vector Search**.

Users can:
1. Upload text files (notes, docs, etc.)
2. Automatically chunk + embed them with Gemini
3. Store embeddings in MongoDB
4. Ask questions → System retrieves relevant chunks → Gemini answers using context

---

## 🚀 Features

- ✂️ **Text Chunking** – Splits uploaded text into 500-character chunks
- 🔗 **Embeddings** – Generates vector embeddings using **Google Gemini (`text-embedding-004`)**
- 💾 **Storage** – Saves chunks + embeddings in **MongoDB Atlas**
- 🔍 **Vector Search** – Retrieves top-k similar chunks via `$vectorSearch`
- 🤖 **Context-Aware Answers** – Feeds retrieved context to **Gemini 1.5 Flash** for responses

---

## 📂 Project Structure

