import { NextResponse } from "next/server";
import { clientIp, limited } from "../../../lib/serverGuard";

export const runtime = "nodejs";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function send(key: string, body: Record<string, unknown>) {
  const r = await fetch(process.env.RESEND_URL || "https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return r.ok;
}

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY, to = process.env.CONSULT_TO_EMAIL;
  if (!key || !to) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (limited("c:" + clientIp(req), 4, 10 * 60_000)) return NextResponse.json({ error: "slow_down" }, { status: 429 });
  let j: Record<string, unknown>;
  try { j = await req.json(); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  if (clip(j.site, 50)) return NextResponse.json({ ok: true }); // honeypot
  const name = clip(j.name, 60), email = clip(j.email, 120), phone = clip(j.phone, 30), concern = clip(j.concern, 60), when = clip(j.when, 20), text = clip(j.text, 3000);
  if (!name || !text || (email && !EMAIL.test(email))) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const from = process.env.CONSULT_FROM || "SehatPlate <onboarding@resend.dev>";
  const pre = `<pre style="font:14px/1.5 system-ui,sans-serif;white-space:pre-wrap">${esc(text)}</pre>`;
  const ok = await send(key, {
    from, to: [to], subject: `Consultation request: ${name} (${concern})`, ...(email ? { reply_to: email } : {}),
    html: `<h2 style="font-family:system-ui">New consultation request</h2><p><b>${esc(name)}</b>${email ? ` · ${esc(email)}` : ""}${phone ? ` · ${esc(phone)}` : ""}<br>Best time: ${esc(when)}</p>${pre}<p style="color:#666;font-size:12px">Sent from SehatPlate. General guidance only, not medical advice.</p>`,
  });
  if (!ok) return NextResponse.json({ error: "send_failed" }, { status: 502 });
  let confirmation = false;
  if (email) {
    confirmation = await send(key, {
      from, to: [email], subject: "We got your SehatPlate consultation request",
      html: `<h2 style="font-family:system-ui">Thanks, ${esc(name)}!</h2><p style="font-family:system-ui">Your request reached Izma Zahir, Nutritionist. A reply usually comes at your chosen time (${esc(when)}).</p>${pre}<p style="color:#666;font-size:12px;font-family:system-ui">General guidance only, not medical advice. For emergencies go to a hospital right away.</p>`,
    });
  }
  return NextResponse.json({ ok: true, confirmation });
}
