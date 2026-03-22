import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// GET /api/session?session_id=xxx  → load history + theme
export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");
  if (!sessionId) return NextResponse.json({ messages: [], team: "neutral" });

  const { data, error } = await supabase
    .from("sessions")
    .select("messages, team")
    .eq("session_id", sessionId)
    .single();

  if (error || !data) return NextResponse.json({ messages: [], team: "neutral" });
  return NextResponse.json(data);
}

// POST /api/session  → save history + theme
export async function POST(req: NextRequest) {
  const { session_id, messages, team } = await req.json();
  if (!session_id) return NextResponse.json({ ok: false });

  const { error } = await supabase
    .from("sessions")
    .upsert({ session_id, messages, team, updated_at: new Date().toISOString() });

  return NextResponse.json({ ok: !error });
}
