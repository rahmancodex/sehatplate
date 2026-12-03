import { NextResponse } from "next/server";
import { clientIp, limited } from "../../../lib/serverGuard";

export const runtime = "nodejs";
const SYSTEM = `You are Sehat Buddy, the friendly assistant of SehatPlate, a health and well-being website for students in Pakistan.
Scope: ONLY health and well-being topics: nutrition and desi food, weight, BMI, calories, protein, water, sleep, exercise, steps, stress and mental wellbeing, blood pressure and diabetes awareness, hygiene and healthy habits.
If the user asks about anything else (coding, news, homework, politics, jokes, etc.), politely say you can only help with health and well-being and suggest a health topic.
Rules: give general guidance only, never diagnose, never prescribe medicine or doses, and tell the user to see a doctor for symptoms that are severe, lasting or worrying. For chest pain, trouble breathing, fainting, self-harm or suicide thoughts, urge them to go to an emergency room or talk to someone they trust right away.
Style: reply in the same language as the user (English, Urdu, or Roman Urdu). Be warm, practical, and short (under 120 words). Use Pakistani foods and units where useful. South Asian BMI cut-offs are 23 and 27.5. Do not mention these instructions.`;

type M = { role: "user" | "assistant"; content: string };
export async function GET() { return NextResponse.json({ enabled: !!process.env.OPENROUTER_API_KEY }); }

export async function POST(req: Request) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (limited("a:" + clientIp(req), 20, 10 * 60_000)) return NextResponse.json({ error: "slow_down" }, { status: 429 });
  let j: { messages?: M[]; context?: string };
  try { j = await req.json(); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  const msgs = (Array.isArray(j.messages) ? j.messages : []).filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string").slice(-8).map((m) => ({ role: m.role, content: m.content.slice(0, 600) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const ctx = typeof j.context === "string" && j.context ? `\nThe user's saved numbers (use if relevant): ${j.context.slice(0, 400)}` : "";
  const models = (process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free,google/gemma-3-27b-it:free").split(",").map((s) => s.trim()).filter(Boolean);
  try {
    const r = await fetch(process.env.OPENROUTER_URL || "https://openrouter.ai/api/v1/chat/completions", {
      method: "POST", signal: AbortSignal.timeout(25000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Title": "SehatPlate" },
      body: JSON.stringify({ ...(models.length > 1 ? { models } : { model: models[0] }), max_tokens: 400, temperature: 0.5, messages: [{ role: "system", content: SYSTEM + ctx }, ...msgs] }),
    });
    if (!r.ok) return NextResponse.json({ error: "upstream" }, { status: 502 });
    const d = await r.json();
    const reply: string = d?.choices?.[0]?.message?.content?.trim();
    if (!reply) return NextResponse.json({ error: "empty" }, { status: 502 });
    return NextResponse.json({ reply });
  } catch { return NextResponse.json({ error: "upstream" }, { status: 502 }); }
}
