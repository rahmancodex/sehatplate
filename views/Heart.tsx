"use client";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { AgeDial, useDefaults } from "../components/ProfileDials";
import { Btn, Card, Dial, Evidence, PageHead, toast } from "../components/ui";
import { hrZones, maxHr } from "../lib/calc";
import { useStore } from "../store/useStore";

export default function Heart() {
  const { profile: p, setProfile } = useStore();
  useDefaults({ age: 20, restingHr: 70 });
  const age = p.age ?? 20, rest = p.restingHr ?? 70;
  const zones = hrZones(age, rest);
  const [sel, setSel] = useState<number | null>(null);
  const bpm = sel == null ? rest : Math.round((zones[sel].from + zones[sel].to) / 2);
  const taps = useRef<number[]>([]);
  const [tapBpm, setTapBpm] = useState<number | null>(null);
  const tap = () => {
    const now = performance.now(); if (taps.current.length && now - taps.current[taps.current.length - 1] > 2500) taps.current = [];
    taps.current.push(now); taps.current = taps.current.slice(-12);
    if (taps.current.length >= 5) setTapBpm(Math.round(((taps.current.length - 1) / (now - taps.current[0])) * 60000));
  };
  return (
    <>
      <PageHead eyebrow="Heart" title="Heart-rate" em="zones" sub="Find how hard to train. Tap the zones, and see your heart beat at that pace." />
      <div className="grid g2">
        <Card>
          <AgeDial min={12} max={80} />
          <Dial label="Resting heart rate" unit="bpm" min={40} max={110} value={rest} onChange={(v) => setProfile({ restingHr: Math.round(v) })} />
          <div className="kpis"><div className="kpi"><b>{maxHr(age)}</b><span>Max bpm (Tanaka)</span></div><div className="kpi"><b>{rest}</b><span>Resting</span></div><div className="kpi"><b>{maxHr(age) - rest}</b><span>Reserve</span></div></div>
        </Card>
        <Card i={1} style={{ textAlign: "center" }}>
          <motion.svg className="heart" viewBox="0 0 100 90" style={{ ["--bpm" as string]: 60 / bpm + "s" }}><path d="M50 84C14 56 4 38 4 24 4 11 14 3 26 3c10 0 20 6 24 14C54 9 64 3 74 3c12 0 22 8 22 21 0 14-10 32-46 60z" fill={sel == null ? "#FF7A59" : zones[sel].color} stroke="#11271c" strokeWidth="4" strokeLinejoin="round" /></motion.svg>
          <div className="resbig" style={{ marginTop: 6 }}>{bpm}<small>bpm</small></div>
          <p className="hint">{sel == null ? "Resting. Tap a zone below." : zones[sel].name}</p>
        </Card>
      </div>
      <Card i={2} style={{ marginTop: 18 }}>
        <h3>Your zones</h3>
        {zones.map((z, i) => <div key={z.name} role="button" tabIndex={0} className={"zone" + (sel === i ? " on" : "")} style={{ ["--zc" as string]: z.color }} onClick={() => setSel(sel === i ? null : i)} onKeyDown={(e) => e.key === "Enter" && setSel(i)}><div><b>{z.name}</b><small>{z.hint}</small></div><span className="bpm">{z.from}-{z.to}</span></div>)}
        <p className="small muted">Uses the Karvonen method with your resting pulse.</p>
      </Card>
      <Card i={3} style={{ marginTop: 18, textAlign: "center" }}>
        <h3>Measure your pulse</h3>
        <p className="small muted" style={{ marginBottom: 12 }}>Find your pulse on your wrist and tap the button on every beat. After 5 taps you get a reading.</p>
        <motion.button className="pulsebtn" whileTap={{ scale: 0.9 }} onClick={tap}>{tapBpm ?? "TAP"}</motion.button>
        <div className="acts" style={{ justifyContent: "center" }}>
          <Btn size="sm" variant="ghost" onClick={() => { taps.current = []; setTapBpm(null); }}>Reset</Btn>
          {tapBpm && tapBpm >= 40 && tapBpm <= 130 && <Btn size="sm" variant="li" onClick={() => { setProfile({ restingHr: tapBpm }); toast("Saved as resting pulse"); }}>Use as resting</Btn>}
        </div>
      </Card>
      <Evidence>Max HR: Tanaka et al. 2001 (208 − 0.7 × age). Zones: Karvonen heart-rate-reserve method. Normal adult resting pulse is 60-100 bpm.</Evidence>
    </>
  );
}
