"use client";
import { useState } from "react";
import { Copy, Mail, MessageCircle } from "lucide-react";
import { Btn, Card, ChoiceCards, Evidence, Note, PageHead, Seg, toast } from "../components/ui";
import { useStorage } from "../lib/useStorage";
import { CONCERNS, resultsSummary, type Concern } from "../lib/summary";
import { CONTACT, mailLink, waLink } from "../lib/contact";
import { useStore } from "../store/useStore";

export default function Consult() {
  const { profile: p } = useStore();
  const [f, setF] = useStorage("sehatplate.consult", { name: "", phone: "", concern: "weight" as Concern, msg: "", when: "evening", include: 1 });
  const [done, setDone] = useState(false);
  const label = CONCERNS.find((c) => c.value === f.concern)!.title;
  const text = [
    `Dear Izma Zahir, I would like to request a health consultation via SehatPlate.`, "",
    `Name: ${f.name || p.name || "(not given)"}`, f.phone ? `Phone: ${f.phone}` : "", `Concern: ${label}`, `Best time: ${f.when === "morning" ? "Morning" : f.when === "afternoon" ? "Afternoon" : "Evening"}`,
    f.msg ? `Message: ${f.msg}` : "", f.include ? `\nMy results:\n${resultsSummary(p)}` : "", "", "(General guidance only, not medical advice.)",
  ].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
  const ok = (f.name || p.name || "").trim().length > 0;
  const copy = async () => { try { await navigator.clipboard.writeText(text); toast("Request copied"); } catch { toast("Couldn't copy here"); } };
  const go = (url: string) => { if (!ok) { toast("Please add your name first"); return; } setDone(true); window.open(url, "_blank", "noopener,noreferrer"); };
  const step = (n: number, t: string) => <h3 className="cstep"><span>{n}</span>{t}</h3>;
  return (
    <>
      <PageHead eyebrow="Consultation" title="Talk to a" em="health guide" sub="Three quick steps. Your results are attached and the message opens ready to send." />
      <div className="provider">
        <div className="pav">IZ</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b className="pname">Izma Zahir</b>
          <div className="xs muted">Lecturer, Health &amp; Well-being (HWB 101)</div>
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
          <pre className="reqpre">{text}</pre>
          <div className="acts">
            <Btn variant="or" onClick={() => go(waLink(text))}><MessageCircle size={17} /> WhatsApp</Btn>
            <Btn variant="li" onClick={() => go(mailLink("Health consultation request", text))}><Mail size={17} /> Email</Btn>
            <Btn variant="ghost" size="sm" onClick={copy}><Copy size={15} /> Copy</Btn>
          </div>
          {!ok && <p className="hint" style={{ marginTop: 10 }}>Add your name in step 1 to enable sending.</p>}
          {done && <Note tone="g" style={{ marginTop: 12 }}>Your message is ready. Press send in WhatsApp or your email app. A reply usually comes at your chosen time.</Note>}
          {!CONTACT.whatsapp && !CONTACT.email && <p className="hint" style={{ marginTop: 10 }}>Site owner: set the WhatsApp number or email in <code>lib/contact.ts</code> so requests go straight to Izma Zahir. Until then, the visitor picks who to send to.</p>}
        </Card>
      </div>
      <Note style={{ marginTop: 18 }}>This is general health guidance, not medical advice or a diagnosis. For chest pain, breathing trouble, fainting or any emergency, go to a hospital right away.</Note>
      <Evidence>Nothing is stored on a server. Your details only go where you choose to send them.</Evidence>
    </>
  );
}
