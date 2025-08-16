import { GoogleGenerativeAI } from "@google/generative-ai";

// 🔑 Initialize the Google Generative AI client using API Key
// Make sure you have NEXT_PUBLIC_GEMINI_API_KEY set in your .env.local file
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY!);

/**
 * getEmbedding
 * ----------------------
 * 📌 Purpose:
 * This function generates a numerical embedding (vector representation)
 * for a given text using Google's Gemini "text-embedding-004" model.
 *
 * ✅ Why Embeddings?
 * - Embeddings are vectorized representations of text.
 * - They allow us to perform semantic similarity searches
 *   (e.g., find similar documents, power RAG, chatbot memory).
 *
 * @param text (string) - Input text that needs to be converted into an embedding.
 * @returns Promise<number[]> - An array of floating-point numbers (the embedding vector).
 */
export async function getEmbedding(text: string): Promise<number[]> {
  // Select the embedding model (Gemini's latest embedding model).
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });

  // Call embedContent to get the vector representation of the input text
  const result = await model.embedContent(text);

  // Return the embedding values (array of floats)
  return result.embedding.values;
}
