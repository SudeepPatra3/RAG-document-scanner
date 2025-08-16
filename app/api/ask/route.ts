import { NextResponse } from "next/server";
import clientPromise from "../../lib/mongodb";
import { GoogleGenerativeAI } from "@google/generative-ai";

// 🔑 Initialize Gemini SDK
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY!);

/**
 * POST /api/ask
 * ---------------------------------
 * 📌 Purpose:
 * Handles user questions using RAG:
 * 1. Embed the question
 * 2. Find relevant chunks from MongoDB using $vectorSearch
 * 3. Pass context + question to Gemini
 * 4. Return AI-generated answer + sources
 *
 * Request body:
 * {
 *   "question": "What is X?"
 * }
 *
 * Response:
 * {
 *   "question": "What is X?",
 *   "answer": "...",
 *   "sources": ["file1.txt", "file2.txt"]
 * }
 */
export async function POST(req: Request) {
  try {
    const { question } = await req.json();

    if (!question) {
      return NextResponse.json({ error: "Missing question" }, { status: 400 });
    }

    // 1️⃣ Generate embedding for the user question
    const embeddingModel = genAI.getGenerativeModel({
      model: "text-embedding-004",
    });

    const embeddingRes = await embeddingModel.embedContent(question);
    const queryEmbedding = embeddingRes.embedding.values;

    // 2️⃣ Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("gemini_notepad");
    const collection = db.collection("chunks");

    // 3️⃣ Run vector similarity search in MongoDB Atlas
    const results = await collection
      .aggregate([
        {
          $vectorSearch: {
            index: "embedding_index", // ⚠️ Must match Atlas Vector Index name
            queryVector: queryEmbedding,
            path: "embedding",
            numCandidates: 100, // Higher → better recall, more compute
            limit: 3, // Top 3 relevant chunks
          },
        },
      ])
      .toArray();

    // 4️⃣ Prepare context text from retrieved chunks
    const contextText = results.map((r) => r.chunk).join("\n");

    // 5️⃣ Ask Gemini with context
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are a helpful assistant. 
Use the following context to answer the user's question. 
If the context does not contain the answer, say "I don’t know based on the provided documents."

Context:
${contextText}

Question: ${question}
    `;

    const response = await model.generateContent(prompt);
    const answer = response.response.text();

    // 6️⃣ Return answer + sources
    return NextResponse.json({
      question,
      answer,
      sources: results.map((r) => r.source || "unknown"), // ✅ fixed field name
    });
  } catch (err: any) {
    console.error("❌ Error in /api/ask:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
