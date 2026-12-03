import { NextResponse } from "next/server";
import { clientIp, limited } from "../../../lib/serverGuard";

export const runtime = "nodejs";
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Sends the request with FormSubmit (free, no API key or domain needed). Recipient comes from the CONSULT_TO_EMAIL env variable. */
export async function POST(req: Request) {
  const to = process.env.CONSULT_TO_EMAIL;
  if (!to) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (limited("c:" + clientIp(req), 4, 10 * 60_000)) return NextResponse.json({ error: "slow_down" }, { status: 429 });
  let j: Record<string, unknown>;
  try { j = await req.json(); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  if (clip(j.site, 50)) return NextResponse.json({ ok: true }); // honeypot
  const name = clip(j.name, 60), email = clip(j.email, 120), phone = clip(j.phone, 30), concern = clip(j.concern, 60), when = clip(j.when, 20), text = clip(j.text, 3000);
  if (!name || !text || (email && !EMAIL.test(email))) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const origin = req.headers.get("origin") || req.headers.get("referer") || "https://sehatplate.vercel.app";
  try {
    const r = await fetch(`${process.env.FORMSUBMIT_URL || "https://formsubmit.co/ajax"}/${encodeURIComponent(to)}`, {
      method: "POST", signal: AbortSignal.timeout(20000),
      headers: { "Content-Type": "application/json", Accept: "application/json", Origin: new URL(origin).origin, Referer: origin },
      body: JSON.stringify({
        _subject: `SehatPlate consultation request: ${name} (${concern})`, _template: "box", _captcha: "false",
        ...(email ? { _replyto: email, email, _autoresponse: `Thanks ${name}! Your consultation request reached Izma Zahir, Nutritionist. A reply usually comes at your chosen time (${when}). General guidance only, not medical advice. For emergencies go to a hospital right away.` } : {}),
        Name: name, Phone: phone || "-", Concern: concern, "Best time": when, Request: text,
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || String(d.success) !== "true") return NextResponse.json({ error: "send_failed", detail: String(d.message || "").slice(0, 200) }, { status: 502 });
    return NextResponse.json({ ok: true, confirmation: !!email });
  } catch { return NextResponse.json({ error: "send_failed" }, { status: 502 }); }
}
