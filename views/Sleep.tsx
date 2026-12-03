"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Btn, Card, Evidence, Note, PageHead, Seg } from "../components/ui";
import { bedtimes, fmtClock, wakeTimes } from "../lib/calc";

const toMin = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };

export default function Sleep() {
  const [mode, setMode] = useState<"wake" | "bed">("wake");
  const [t, setT] = useState("06:00");
  const res = mode === "wake" ? bedtimes(toMin(t)) : wakeTimes(toMin(t));
  const now = () => { const d = new Date(); setMode("bed"); setT(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`); };
  return (
    <>
      <PageHead eyebrow="Sleep" title="Sleep" em="calculator" sub="Sleep runs in 90-minute cycles. Waking at the end of one feels easier than waking in the middle." />
      <Card>
        <Seg full value={mode} onChange={setMode} options={[{ value: "wake", label: "I need to wake at…" }, { value: "bed", label: "I'm sleeping at…" }]} />
        <div className="field" style={{ marginTop: 16 }}><label className="f">{mode === "wake" ? "Wake-up time" : "Bedtime"}</label><input className="in" type="time" value={t} onChange={(e) => e.target.value && setT(e.target.value)} style={{ fontSize: 28, fontFamily: "Bricolage Grotesque", fontWeight: 800 }} /></div>
        <Btn size="sm" variant="ghost" onClick={now}>Sleep now</Btn>
      </Card>
      <h2 style={{ fontSize: 24, margin: "20px 0 10px" }}>{mode === "wake" ? "Go to bed at" : "Wake up at"}</h2>
      {res.map((r, i) => (
        <motion.div key={mode + t + r.cycles} className="combo" style={{ background: r.cycles === 5 ? "var(--lime)" : "#fff" }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
          <div className="tot"><span style={{ fontSize: 30 }}>{fmtClock(r.at)}</span><span>{r.cycles} cycles · {r.hours} h</span></div>
          <div className="hint">{r.cycles === 5 ? "Recommended, about 7.5 hours" : r.cycles === 6 ? "9 hours, good for hard training days" : "6 hours, a minimum if you must"}</div>
        </motion.div>
      ))}
      <Note style={{ marginTop: 12 }}>Includes about 15 minutes to fall asleep. Adults need 7 to 9 hours. Put the phone away 30 minutes before bed.</Note>
      <Evidence>Based on 90-minute sleep cycles. Adult recommendation of 7+ hours: Watson et al., Sleep 2015 (AASM/SRS consensus).</Evidence>
    </>
  );
}
