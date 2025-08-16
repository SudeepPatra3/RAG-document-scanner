import { MongoClient } from "mongodb";

// 🔑 MongoDB connection string (stored in your .env.local file)
// Make sure you have NEXT_PUBLIC_MANGO_KEY defined in your environment variables.
const uri = process.env.NEXT_PUBLIC_MANGO_KEY as string;

// 👉 Connection options (can be used for advanced configs like poolSize, ssl, etc.)
// Currently empty, so it uses MongoDB defaults.
const options = {};

// Declare client and clientPromise which will be reused across requests
let client;
let clientPromise: Promise<MongoClient>;

/**
 * ⚡ Explanation:
 * In Next.js, API routes and server-side functions can run multiple times.
 * If we create a new MongoClient connection on each request, it will quickly
 * exhaust available connections and crash the server.
 *
 * ✅ Solution:
 * - In development, we cache the clientPromise in the global object
 *   so it persists across hot reloads (avoiding multiple connections).
 * - In production, we create a new connection only once since
 *   the server process does not restart like in development.
 */
if (process.env.NODE_ENV === "development") {
  // @ts-ignore
  if (!global._mongoClientPromise) {
    // Create a new MongoClient and connect once
    client = new MongoClient(uri, options);
    // Save the connection in the global object
    // so it persists across hot reloads in dev mode
    // @ts-ignore
    global._mongoClientPromise = client.connect();
  }
  // Reuse the cached connection
  // @ts-ignore
  clientPromise = global._mongoClientPromise;
} else {
  // In production: always create a new client and connect once
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

// 🚀 Export the promise so it can be used in other files
// Example: const client = await clientPromise;
export default clientPromise;
