"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Btn, Card, Evidence, Note, PageHead, Seg, party } from "../components/ui";
import { ShareBar, type ShareData } from "../components/share";

const PHASES = [["Breathe in", 1.0], ["Hold", 1.0], ["Breathe out", 0.55], ["Hold", 0.55]] as const;
const WHO5 = ["I have felt cheerful and in good spirits", "I have felt calm and relaxed", "I have felt active and full of energy", "I woke up feeling fresh and rested", "My daily life has been filled with things that interest me"];
const OPTS = ["At no time", "Some of the time", "Less than half the time", "More than half the time", "Most of the time", "All of the time"];

function Breathe() {
  const [on, setOn] = useState(false), [ph, setPh] = useState(0), [cycles, setCycles] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setPh((p) => { const n = (p + 1) % 4; if (n === 0) setCycles((c) => c + 1); return n; }), 4000);
    return () => clearInterval(t);
  }, [on]);
  return (
    <Card style={{ textAlign: "center" }}>
      <h3>Box breathing</h3><p className="small muted">4 seconds in, hold, out, hold. Calms nerves before an exam or a presentation.</p>
      <div style={{ height: 240, display: "grid", placeItems: "center" }}>
        <motion.div animate={{ scale: on ? PHASES[ph][1] : 0.55 }} transition={{ duration: on ? 4 : 0.6, ease: "easeInOut" }} style={{ width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #C8F169, #3CCBDD)", border: "3px solid #11271c", boxShadow: "0 6px 0 #11271c", display: "grid", placeItems: "center", font: '800 20px "Bricolage Grotesque"' }}>
          <AnimatePresence mode="wait"><motion.span key={on ? ph : "idle"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{on ? PHASES[ph][0] : "Ready?"}</motion.span></AnimatePresence>
        </motion.div>
      </div>
      <p className="hint">Cycles completed: <b>{cycles}</b></p>
      <div className="acts" style={{ justifyContent: "center" }}><Btn variant={on ? "ghost" : "li"} onClick={() => { setOn(!on); setPh(0); if (on && cycles >= 3) party(40); }}>{on ? "Stop" : "Start breathing"}</Btn></div>
    </Card>
  );
}

function CheckIn() {
  const [a, setA] = useState<(number | null)[]>(WHO5.map(() => null));
  const done = a.every((x) => x != null), raw = a.reduce<number>((s, x) => s + (x ?? 0), 0), score = raw * 4;
  const [c, label, tip] = score >= 70 ? ["#7BE495", "Good wellbeing", "Keep the habits that help: sleep, walks, friends and family."] : score >= 50 ? ["#C8F169", "Doing okay", "Try the breathing exercise, a daily walk and talking to someone you trust."] : ["#FFC83D", "Low wellbeing", "A score under 50 is worth talking about. Please speak to a doctor, counsellor or someone you trust."];
  const share: ShareData = { kicker: "My wellbeing check-in", big: String(score), unit: "/ 100", pill: label, pillColor: c, line: tip, stats: [["Questions", "WHO-5"]], text: `My WHO-5 wellbeing score is ${score}/100. Try it on SehatPlate:`, file: "sehatplate-wellbeing.png", theme: "sun", emoji: "🧠" };
  return (
    <Card>
      <h3>WHO-5 wellbeing check</h3><p className="small muted" style={{ marginBottom: 12 }}>Over the last two weeks…</p>
      {WHO5.map((q, qi) => (
        <div key={q} className="field"><label className="f" style={{ textTransform: "none", letterSpacing: 0, fontSize: 14, color: "var(--ink)" }}>{qi + 1}. {q}</label>
          <select className="in" value={a[qi] ?? ""} onChange={(e) => setA(a.map((x, i) => (i === qi ? parseInt(e.target.value) : x)))}><option value="" disabled>Choose…</option>{OPTS.map((o, v) => <option key={o} value={v}>{o}</option>)}</select></div>
      ))}
      {done && <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: "center" }}><div className="bigscore" style={{ fontSize: 80 }}>{score}</div><div className="catpill" style={{ background: c }}>{label}</div><p style={{ margin: "10px 0", fontWeight: 600 }}>{tip}</p><ShareBar data={share} /></motion.div>}
    </Card>
  );
}

export default function Mind() {
  const [tab, setTab] = useState<"b" | "c">("b");
  return (
    <>
      <PageHead eyebrow="Mind" title="Calm &" em="check-in" sub="Mental health is health. Two quick tools: a guided breathing circle and the WHO-5 wellbeing score." />
      <div style={{ marginBottom: 14 }}><Seg full value={tab} onChange={setTab} options={[{ value: "b", label: "Breathe" }, { value: "c", label: "Check-in" }]} /></div>
      {tab === "b" ? <Breathe /> : <CheckIn />}
      <Note style={{ marginTop: 18 }}>This is not a diagnosis. If you feel hopeless or think about harming yourself, please talk to someone you trust or a doctor right away.</Note>
      <Evidence>WHO-5 Well-Being Index (WHO Regional Office for Europe, 1998), score = raw total × 4. Box breathing is a common slow-breathing technique.</Evidence>
    </>
  );
}
