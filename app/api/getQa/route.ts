import { NextResponse } from "next/server";
import clientPromise from "../../lib/mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("gemini_notepad");
    const collection = db.collection("qa");
    // Actually fetch the docs
    const items = await collection.find({}).toArray();
    // Convert ObjectId to string for Next.js
    const serializedItems = items.map((item) => ({
      ...item,
      _id: item._id.toString(),
    }));

    return NextResponse.json(serializedItems);
  } catch (err: any) {
    console.error("Error in get-qa:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
