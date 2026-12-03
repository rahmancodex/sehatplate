"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, Evidence, Note, PageHead, Seg } from "../components/ui";
import { useStorage } from "../lib/useStorage";

const toMin = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const pad = (n: number) => String(n).padStart(2, "0");
const hms = (sec: number) => `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`;
const clock = (min: number) => { const h = Math.floor(min / 60) % 24, ap = h >= 12 ? "PM" : "AM"; return `${((h + 11) % 12) + 1}:${pad(min % 60)} ${ap}`; };

export default function Fasting() {
  const [cfg, setCfg] = useStorage("sehatplate.fast", { mode: "roza" as "roza" | "if", sehri: "05:00", iftar: "17:30", eat: "12:00" });
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  if (!now) return null;
  // fasting window [startMin, endMin) in minutes of day, may wrap midnight
  const eatStart = toMin(cfg.eat);
  const [fStart, fEnd] = cfg.mode === "roza" ? [toMin(cfg.sehri), toMin(cfg.iftar)] : [(eatStart + 8 * 60) % 1440, eatStart];
  const cur = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const len = (fEnd - fStart + 1440) % 1440 || 1440;
  const sinceStart = (cur - fStart + 1440) % 1440;
  const fasting = sinceStart < len;
  const remainSec = Math.round(((fasting ? len - sinceStart : 1440 - sinceStart) * 60));
  const pct = fasting ? sinceStart / len : 0;
  const R = 78, C = 2 * Math.PI * R;
  const nextLabel = cfg.mode === "roza" ? (fasting ? "until iftar" : "until next sehri ends") : (fasting ? "until your eating window" : "of eating window left");
  const winLeft = cfg.mode === "if" && !fasting ? Math.round((((fStart - cur + 1440) % 1440) * 60)) : remainSec;
  return (
    <>
      <PageHead eyebrow="Fasting" title="Roza &" em="fasting timer" sub="Live countdown for roza, or a 16:8 eating window. Times are set by you, so they work in any city." />
      <div className="grid g2">
        <Card>
          <div className="field"><label className="f">Mode</label><Seg full value={cfg.mode} onChange={(v) => setCfg({ ...cfg, mode: v })} options={[{ value: "roza", label: "Roza (Ramadan)" }, { value: "if", label: "16:8 fasting" }]} /></div>
          {cfg.mode === "roza" ? (
            <div className="two"><div className="field"><label className="f">Sehri ends</label><input className="in" type="time" value={cfg.sehri} onChange={(e) => e.target.value && setCfg({ ...cfg, sehri: e.target.value })} /></div>
              <div className="field"><label className="f">Iftar</label><input className="in" type="time" value={cfg.iftar} onChange={(e) => e.target.value && setCfg({ ...cfg, iftar: e.target.value })} /></div></div>
          ) : <div className="field"><label className="f">Eating window starts</label><input className="in" type="time" value={cfg.eat} onChange={(e) => e.target.value && setCfg({ ...cfg, eat: e.target.value })} /><p className="hint" style={{ marginTop: 6 }}>Eat between {clock(eatStart)} and {clock((eatStart + 480) % 1440)}. Fast the other 16 hours.</p></div>}
          <p className="hint">Check your local sehri and iftar times from your city's timetable.</p>
        </Card>
        <Card i={1} style={{ textAlign: "center" }}>
          <div className="donut" style={{ width: 210, height: 210 }}>
            <svg viewBox="0 0 180 180"><circle cx="90" cy="90" r={R} fill="none" stroke="#fff" strokeWidth="16" /><circle cx="90" cy="90" r={R + 8} fill="none" stroke="#11271c" strokeWidth="2.5" /><circle cx="90" cy="90" r={R - 8} fill="none" stroke="#11271c" strokeWidth="2.5" />
              <motion.circle cx="90" cy="90" r={R} fill="none" stroke={fasting ? "#FF7A59" : "#7BE495"} strokeWidth="16" strokeLinecap="round" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - (fasting ? pct : 1)) }} transition={{ duration: 0.8 }} /></svg>
            <div className="mid"><div><b style={{ fontSize: 26 }}>{hms(winLeft)}</b><span>{nextLabel}</span></div></div>
          </div>
          <div className="catpill" style={{ background: fasting ? "#FFC83D" : "#7BE495", marginTop: 12 }}>{fasting ? "Fasting now" : "Eating time"}</div>
        </Card>
      </div>
      <Card i={2} style={{ marginTop: 18 }}>
        <h3>{cfg.mode === "roza" ? "Healthy roza tips" : "Fasting tips"}</h3>
        {(cfg.mode === "roza" ? [["🌅", "Sehri: daal, eggs, dahi and oats keep you full. Skip too much salt and fried food."], ["🌇", "Iftar: start with water and dates, then a normal meal. Avoid overeating pakora and sweets."], ["💧", "Drink 8 glasses between iftar and sehri. Use the Water page Roza plan."], ["🚶", "A short walk after taraweeh is gentle exercise."]] : [["🥚", "Break your fast with protein and sabzi, not just sweets."], ["💧", "Water, black tea or coffee without sugar are fine while fasting."], ["⚠️", "Not suitable for pregnancy, diabetes on medicines, or under 18 without a doctor."]]).map(([e, t]) => <div className="tipli" key={t}><i style={{ background: "#FFE08A" }}>{e}</i><span>{t}</span></div>)}
      </Card>
      <Note style={{ marginTop: 18 }}>People with diabetes, pregnancy or any medical condition should ask a doctor before fasting.</Note>
      <Evidence>Timer counts from the times you set. 16:8 is a popular pattern, but evidence on weight loss beyond eating fewer calories is mixed.</Evidence>
    </>
  );
}
