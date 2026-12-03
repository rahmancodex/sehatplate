"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Btn, Card, Evidence, Note, PageHead, Seg, party, toast, AnimatedNumber } from "../components/ui";
import { WeightDial } from "../components/ProfileDials";
import { ShareBar, type ShareData } from "../components/share";
import { useLocalState } from "../lib/hooks";
import { glassesFor, waterLitres } from "../lib/calc";
import { todayIso, useStore } from "../store/useStore";

export default function Water() {
  const { profile, days, setWater, setGoal } = useStore();
  const [act, setAct] = useLocalState<number>("w.act", 0);
  const [hot, setHot] = useLocalState<boolean>("w.hot", false);
  const [roza, setRoza] = useLocalState<boolean>("w.roza", false);
  const L = waterLitres(profile.weightKg, act, hot), glasses = Math.max(4, glassesFor(L));
  const today = todayIso(), have = days[today]?.water ?? 0, pct = Math.min(1, have / glasses);
  const done = useRef(false);
  useEffect(() => { if (have >= glasses && !done.current) { party(80); toast("Goal reached! Well done 💧"); } done.current = have >= glasses; }, [have, glasses]);
  const plan: [string, string, number][] = [["At iftar", "🌇", Math.round(glasses * 0.2)], ["After Maghrib & Taraweeh", "🌙", Math.round(glasses * 0.45)], ["Before sehri", "🌅", glasses - Math.round(glasses * 0.2) - Math.round(glasses * 0.45)]];
  const share: ShareData = { kicker: "My daily water", big: L.toFixed(1), unit: "litres", pill: `${glasses} glasses`, pillColor: "#BDEBF2", line: roza ? "Spread across iftar, night and sehri." : "Sip through the day, not all at once.", stats: [["Today", `${have} / ${glasses}`], ["Weight", `${profile.weightKg} kg`]], text: `I should drink ${L.toFixed(1)} L of water a day. Check yours on SehatPlate:`, file: "sehatplate-water.png" };
  const left = Math.max(0, glasses - have);
  const remind: ShareData = { kicker: "Friendly reminder", big: "Drink", unit: "water", pill: left ? `${left} glass${left > 1 ? "es" : ""} to go` : "Goal done!", pillColor: "#3CCBDD", line: left ? "Pause, put the phone down and have a glass of water right now. Your body will thank you." : "Hydration goal reached today. Keep it up!", stats: [["Today", `${have} / ${glasses}`], ["Daily need", `${L.toFixed(1)} L`]], text: "Time to drink water! 💧 Check your daily need on SehatPlate:", file: "sehatplate-drink-water.png", theme: "blue", emoji: "💧" };
  const y = 232 - pct * 200;
  return (
    <>
      <PageHead eyebrow="Hydration" title="Water" em="tracker" sub="About 33 ml per kg of body weight, plus extra for exercise and heat." />
      <div className="grid g2">
        <Card>
          <WeightDial />
          <div className="field"><label className="f">Exercise today</label><Seg full value={act} onChange={setAct} options={[{ value: 0, label: "None" }, { value: 0.35, label: "30 min" }, { value: 0.7, label: "60 min+" }]} /></div>
          <div className="field"><label className="f">Weather</label><Seg full value={hot ? 1 : 0} onChange={(v) => setHot(v === 1)} options={[{ value: 0, label: "Normal" }, { value: 1, label: "Hot (summer)" }]} /></div>
          <div className="field"><label className="f">Roza mode</label><Seg full value={roza ? 1 : 0} onChange={(v) => setRoza(v === 1)} options={[{ value: 0, label: "Off" }, { value: 1, label: "On (fasting)" }]} /></div>
          <div className="resbig"><AnimatedNumber value={L} decimals={1} /><small>litres ≈ {glasses} glasses</small></div>
          <ShareBar data={share} extra={<Btn size="sm" variant="ghost" onClick={() => { setGoal({ water: glasses }); toast("Saved as your diary water goal"); }}>Use as goal</Btn>} />
        </Card>
        <Card i={1} style={{ textAlign: "center" }}>
          <h3>Today: {have} / {glasses}</h3>
          <div className="waterwrap">
            <div className="bottle" onClick={() => setWater(today, have + 1)} role="button" aria-label="Add a glass" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setWater(today, have + 1)}>
              <svg viewBox="0 0 150 240">
                <defs><clipPath id="bc"><path d="M52 8h46v22c0 8 24 16 24 40v140a22 22 0 0 1-22 22H50a22 22 0 0 1-22-22V70c0-24 24-32 24-40z" /></clipPath></defs>
                <path d="M52 8h46v22c0 8 24 16 24 40v140a22 22 0 0 1-22 22H50a22 22 0 0 1-22-22V70c0-24 24-32 24-40z" fill="#fff" />
                <g clipPath="url(#bc)"><motion.g animate={{ y }} transition={{ type: "spring", stiffness: 60, damping: 14 }}>
                  <g className="wave2"><path d="M-60 0q15-12 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V260H-60z" fill="#7fd6e3" /></g>
                  <g className="wave1"><path d="M-60 6q15-12 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V260H-60z" fill="#3CCBDD" /></g>
                </motion.g></g>
                <path d="M52 8h46v22c0 8 24 16 24 40v140a22 22 0 0 1-22 22H50a22 22 0 0 1-22-22V70c0-24 24-32 24-40z" fill="none" stroke="#11271c" strokeWidth="4" strokeLinejoin="round" />
                <rect x="48" y="0" width="54" height="12" rx="5" fill="#FF7A59" stroke="#11271c" strokeWidth="4" />
              </svg>
            </div>
          </div>
          <p className="hint">Tap the bottle to add a glass (250 ml)</p>
          <div className="gl">{Array.from({ length: Math.max(glasses, 6) }, (_, i) => <button key={i} className={i < have ? "f" : ""} aria-label={`Glass ${i + 1}`} onClick={() => setWater(today, i + 1 === have ? i : i + 1)}>{i < have ? "💧" : ""}</button>)}</div>
          <div className="acts" style={{ justifyContent: "center" }}><Btn size="sm" variant="ghost" onClick={() => setWater(today, Math.max(0, have - 1))}>− Undo</Btn><Btn size="sm" variant="ghost" onClick={() => setWater(today, 0)}>Reset</Btn></div>
          <div style={{ display: "flex", justifyContent: "center" }}><ShareBar data={remind} shareLabel="Share reminder" saveLabel="Save card" /></div>
        </Card>
      </div>
      {roza && <Card i={2} style={{ marginTop: 18 }}><h3>🌙 Roza plan</h3>{plan.map(([t, e, n]) => <div className="tipli" key={t}><i style={{ background: "#BDEBF2" }}>{e}</i><span><b>{n} glasses</b> · {t}</span></div>)}<Note style={{ marginTop: 10 }}>Sip slowly, not all at once. Go easy on salty and fried food at sehri so you stay hydrated through the day.</Note></Card>}
      <Evidence>Based on EFSA / IOM guidance and the common 30-35 ml per kg rule. Food, tea and milk also add to your fluid intake.</Evidence>
    </>
  );
}
