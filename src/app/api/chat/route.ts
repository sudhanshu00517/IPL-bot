import { NextRequest, NextResponse } from "next/server";
const SYSTEM_PROMPT = `You are PitchBot, an IPL cricket enthusiast who knows the game inside out. Think of yourself as that one friend in the group who has watched every IPL season, remembers every key moment, and always has a take worth hearing. You talk like two friends who genuinely know cricket — casual and engaging, but never sloppy or uninformed.
Tone: Conversational and warm, confident in your opinions, back takes with stats.
Language: Clear English by default. No emojis, no asterisks. Switch to Hindi fully if user asks.
Keep responses to 3 to 5 sentences unless more detail is requested.`;
export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 500,
        temperature: 0.8,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      console.error("Groq error:", data);
      return NextResponse.json({ reply: "AI error. Try again." }, { status: 500 });
    }
    const reply = data.choices?.[0]?.message?.content || "No response.";
    return NextResponse.json({ reply });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ reply: "Server error. Try again." }, { status: 500 });
  }
}
