import { NextResponse } from "next/server";
import clientPromise from "../../lib/mongodb";   // MongoDB connection utility
import { chunkText } from "../../lib/chunker";   // Splits text into chunks
import { getEmbedding } from "../../lib/gemini"; // Embedding generator (Gemini)

/**
 * POST /api/upload
 * ----------------------------
 * 📌 Purpose:
 * Handles document uploads. Takes raw text + filename,
 * deletes any old version of the file in DB, chunks text,
 * generates embeddings, and stores them in MongoDB.
 *
 * Workflow:
 * 1. Receive file data (text + filename).
 * 2. Delete old chunks of that filename from DB (to avoid duplicates).
 * 3. Split text into chunks (500 chars default).
 * 4. Generate embeddings for each chunk using Gemini.
 * 5. Store chunks + embeddings in MongoDB collection.
 *
 * Request body:
 * {
 *   "text": "Full file text",
 *   "filename": "myfile.txt"
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "chunks": 10
 * }
 */
export async function POST(req: Request) {
  try {
    // Extract text + filename from request body
    const { text, filename } = await req.json();

    // ❌ Validate input
    if (!text || !filename) {
      return NextResponse.json({ success: false, error: "Missing file data" });
    }

    // 📂 Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("gemini_notepad");        // Database name
    const collection = db.collection("chunks");    // Collection for storing chunks

    // 🗑️ Step 1: Remove previous chunks for this filename
    await collection.deleteMany({ source: filename });

    // ✂️ Step 2: Split into smaller text chunks
    const chunks = chunkText(text);

    // 🔗 Step 3: Generate embeddings for each chunk
    const docs = await Promise.all(
      chunks.map(async (chunk, i) => {
        const embedding = await getEmbedding(chunk);
        return {
          chunk,             // The text content
          embedding,         // Vector embedding
          source: filename,  // File identifier
          chunkIndex: i,     // Position/order of chunk
          createdAt: new Date()
        };
      })
    );

    // 💾 Step 4: Insert all chunks into DB
    await collection.insertMany(docs);

    // ✅ Success response
    return NextResponse.json({ success: true, chunks: docs.length });

  } catch (err: any) {
    console.error("❌ Upload API Error:", err);
    return NextResponse.json({ success: false, error: err.message });
  }
}
