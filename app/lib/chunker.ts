/**
 * chunkText
 * ----------------------
 * 📌 Purpose:
 * Splits a long text string into smaller chunks of fixed size.
 * This is important because:
 * - LLMs and embedding models have token/character limits.
 * - Storing smaller chunks in a database improves retrieval accuracy.
 *
 * Example:
 * If `text = "HelloWorld"` and `size = 5`,
 * Output → ["Hello", "World"]
 *
 * @param text (string) - The full text to be split into chunks.
 * @param size (number, default = 500) - The maximum length of each chunk.
 * @returns string[] - An array of text chunks.
 */
export function chunkText(text: string, size = 500): string[] {
  const chunks: string[] = []; // Array to store the resulting chunks
  let i = 0;

  // Loop through the text in increments of 'size'
  while (i < text.length) {
    // Take substring from i to i+size
    chunks.push(text.slice(i, i + size));
    i += size; // Move pointer ahead by 'size'
  }

  // Return array of chunks
  return chunks;
}
