import { NextRequest, NextResponse } from "next/server";
import { generateContent, buildPrompt, parseReply, getMockReply } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  const { query, context } = await req.json();

  if (!query) {
    return NextResponse.json({ error: "query required" }, { status: 400 });
  }

  // Try real Gemini first, fall back to mock
  try {
    const prompt = buildPrompt(query, context ?? {
      name: "Maya Creates",
      bio: "UGC creator & brand storyteller",
      links: ["Book a campaign", "Watch TikTok", "Content presets"],
      niche: "creator",
    });
    const raw = await generateContent(prompt);
    console.log("[AI] raw Gemini response:", JSON.stringify(raw.slice(0, 500)));
    const reply = parseReply(raw);
    console.log("[AI] parsed reply:", JSON.stringify({ text: reply.text.slice(0,100), cards: reply.cards.length }));
    return NextResponse.json({ ...reply, source: "gemini" });
  } catch (err) {
    console.warn("Gemini unavailable, using mock:", (err as Error).message);
    const reply = getMockReply(query);
    return NextResponse.json({ ...reply, source: "mock" });
  }
}
