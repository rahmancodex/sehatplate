"use client";
import { useState } from "react";
import { CheckCircle2, Copy, Mail, MessageCircle, Send } from "lucide-react";
import { Btn, Card, ChoiceCards, Evidence, Note, PageHead, Seg, toast } from "../components/ui";
import { useStorage } from "../lib/useStorage";
import { CONCERNS, resultsSummary, type Concern } from "../lib/summary";
import { CONTACT, mailLink, waLink } from "../lib/contact";
import { useStore } from "../store/useStore";

export default function Consult() {
  const { profile: p } = useStore();
  const [f, setF] = useStorage("sehatplate.consult", { name: "", email: "", phone: "", concern: "weight" as Concern, msg: "", when: "evening", include: 1 });
  const [st, setSt] = useState<"idle" | "sending" | "sent" | "fallback">("idle");
  const [conf, setConf] = useState(false);
  const [hp, setHp] = useState("");
  const label = CONCERNS.find((c) => c.value === f.concern)!.title;
  const text = [
    `Dear Izma Zahir, I would like to request a health consultation via SehatPlate.`, "",
    `Name: ${f.name || p.name || "(not given)"}`, f.phone ? `Phone: ${f.phone}` : "", f.email ? `Email: ${f.email}` : "", `Concern: ${label}`, `Best time: ${f.when === "morning" ? "Morning" : f.when === "afternoon" ? "Afternoon" : "Evening"}`,
    f.msg ? `Message: ${f.msg}` : "", f.include ? `\nMy results:\n${resultsSummary(p)}` : "", "", "(General guidance only, not medical advice.)",
  ].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
  const okEmail = !f.email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim());
  const ok = (f.name || p.name || "").trim().length > 0 && okEmail;
  const copy = async () => { try { await navigator.clipboard.writeText(text); toast("Request copied"); } catch { toast("Couldn't copy here"); } };
  const go = (url: string) => { if (!ok) { toast("Please add your name (and a valid email)"); return; } window.open(url, "_blank", "noopener,noreferrer"); };
  const submit = async () => {
    if (!ok) { toast(okEmail ? "Please add your name first" : "That email doesn't look right"); return; }
    setSt("sending");
    try {
      const r = await fetch("/api/consult/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: f.name || p.name, email: f.email.trim(), phone: f.phone, concern: label, when: f.when, text, site: hp }) });
      if (r.ok) { const j = await r.json(); setConf(!!j.confirmation); setSt("sent"); return; }
      if (r.status === 429) { toast("Too many requests, please wait a few minutes"); setSt("idle"); return; }
      setSt("fallback");
    } catch { setSt("fallback"); }
  };
  const reset = () => { setSt("idle"); setF({ ...f, msg: "" }); };
  const step = (n: number, t: string) => <h3 className="cstep"><span>{n}</span>{t}</h3>;
  return (
    <>
      <PageHead eyebrow="Consultation" title="Talk to a" em="health guide" sub="Three quick steps. Your results are attached and the message opens ready to send." />
      <div className="provider">
        <div className="pav">IZ</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b className="pname">Izma Zahir</b>
          <div className="xs muted">Nutritionist</div>
          <div className="chips" style={{ marginTop: 8 }}><span className="chip on">Nutrition basics</span><span className="chip">Healthy habits</span><span className="chip">Wellbeing</span></div>
        </div>
      </div>
      <div className="dodont">
        <div className="do"><b>✅ Good for</b><ul><li>Questions about food, weight, sleep and activity</li><li>Understanding your BMI and calorie results</li><li>Building a small, realistic habit plan</li></ul></div>
        <div className="dont"><b>🚫 Not for</b><ul><li>Emergencies such as chest pain or fainting</li><li>Diagnosing illness or changing medicines</li><li>Sending reports, ID numbers or card details</li></ul></div>
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        <div style={{ display: "grid", gap: 16 }}>
          <Card>
            {step(1, "About you")}
            <div className="field"><label className="f">Your name</label><input className="in" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder={p.name || "e.g. Ali"} /></div>
            <div className="field"><label className="f">Your email (we send you a copy)</label><input className="in" type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" />{!okEmail && <div className="xs" style={{ color: "#c0392b", marginTop: 4 }}>Please check the email address.</div>}</div>
            <div className="field"><label className="f">Phone (optional)</label><input className="in" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="03xx xxxxxxx" /></div>
            <div className="field"><label className="f">Best time to reply</label><Seg full value={f.when} onChange={(v) => setF({ ...f, when: v })} options={[{ value: "morning", label: "Morning" }, { value: "afternoon", label: "Afternoon" }, { value: "evening", label: "Evening" }]} /></div>
          </Card>
          <Card i={1}>
            {step(2, "What do you need help with?")}
            <div className="field"><ChoiceCards value={f.concern} onChange={(v) => setF({ ...f, concern: v })} options={[...CONCERNS]} /></div>
            <div className="field"><label className="f">Anything else? (optional)</label><textarea className="in" rows={3} maxLength={400} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} placeholder="Tell us in a few words" style={{ resize: "vertical" }} /><div className="xs muted" style={{ textAlign: "right" }}>{f.msg.length}/400</div></div>
            <div className="field"><label className="f">Attach my results</label><Seg full value={f.include} onChange={(v) => setF({ ...f, include: v })} options={[{ value: 1, label: "Yes, include" }, { value: 0, label: "No" }]} /></div>
          </Card>
        </div>
        <Card i={2} style={{ alignSelf: "start" }}>
          {step(3, "Review & send")}
          {st === "sent" ? (
            <div className="sentbox">
              <CheckCircle2 size={44} color="#0B3D2A" />
              <h3 style={{ margin: "8px 0 4px" }}>Request sent!</h3>
              <p className="muted" style={{ margin: 0 }}>It has reached Izma Zahir. {conf ? "A confirmation copy is on its way to your email." : f.email ? "We could not send you a copy, but your request is safe." : "Add an email next time to get a copy."}</p>
              <Btn variant="ghost" size="sm" style={{ marginTop: 12 }} onClick={reset}>Send another</Btn>
            </div>
          ) : (
            <>
              <pre className="reqpre">{text}</pre>
              <input className="hpf" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} />
              <Btn variant="or" wide onClick={submit} disabled={st === "sending"}><Send size={17} /> {st === "sending" ? "Sending…" : "Send request"}</Btn>
              {!ok && <p className="hint" style={{ marginTop: 8 }}>Add your name in step 1 to enable sending.</p>}
              {st === "fallback" && <Note tone="g" style={{ marginTop: 10 }}>Online sending isn&apos;t set up yet. Use one of the options below to send your request.</Note>}
              <div className="orrow"><span>or send it yourself</span></div>
              <div className="acts">
                <Btn variant="ghost" size="sm" onClick={() => go(waLink(text))}><MessageCircle size={15} /> WhatsApp</Btn>
                <Btn variant="ghost" size="sm" onClick={() => go(mailLink("Health consultation request", text))}><Mail size={15} /> Email</Btn>
                <Btn variant="ghost" size="sm" onClick={copy}><Copy size={15} /> Copy</Btn>
              </div>
            </>
          )}
        </Card>
      </div>
      <Note style={{ marginTop: 18 }}>This is general health guidance, not medical advice or a diagnosis. For chest pain, breathing trouble, fainting or any emergency, go to a hospital right away.</Note>
      <Evidence>Your request is emailed once to Izma Zahir and nothing is saved on our server. Your confirmation copy goes only to the email you enter.</Evidence>
    </>
  );
}
