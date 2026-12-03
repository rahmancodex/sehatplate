"use client";
import { useState } from "react";
import { Card, Dial, Evidence, Kpi, Note, PageHead, Seg } from "../components/ui";
import { WeightDial } from "../components/ProfileDials";
import { fmtPace, oneRepMax, paceMinPerKm, racePredict } from "../lib/calc";
import { useStore } from "../store/useStore";

const fmtT = (m: number) => { const h = Math.floor(m / 60), mm = Math.floor(m % 60), s = Math.round((m - Math.floor(m)) * 60); return (h ? h + ":" + String(mm).padStart(2, "0") : String(mm)) + ":" + String(s % 60).padStart(2, "0"); };

function Lift() {
  const [w, setW] = useState(60), [r, setR] = useState(8);
  const rm = oneRepMax(w, r);
  return (
    <>
      <Card><Dial label="Weight lifted" unit="kg" min={5} max={250} step={2.5} value={w} onChange={setW} /><Dial label="Reps you managed" unit="reps" min={1} max={20} value={r} onChange={(v) => setR(Math.round(v))} /></Card>
      <Card i={1} style={{ marginTop: 18 }}>
        <div className="resbig">{rm.toFixed(1)}<small>kg estimated 1-rep max</small></div>
        {[95, 90, 85, 80, 75, 70, 60, 50].map((pc) => <div className="tipli" key={pc}><i style={{ background: "#FFE08A", fontSize: 12, fontWeight: 800 }}>{pc}%</i><span><b>{(rm * pc / 100).toFixed(1)} kg</b> <span className="muted small">· about {Math.max(1, Math.round(30 * (1 / (pc / 100) - 1)))} reps</span></span></div>)}
        <p className="hint" style={{ marginTop: 8 }}>Estimate gets less accurate above 10 reps. Always lift with a spotter and warm up first.</p>
      </Card>
      <Evidence>Epley formula: 1RM = weight × (1 + reps ÷ 30). Percent table follows the same formula.</Evidence>
    </>
  );
}

function Run() {
  const { profile: p } = useStore();
  const [km, setKm] = useState(5), [min, setMin] = useState(30);
  const pace = paceMinPerKm(km, min), speed = km / (min / 60);
  return (
    <>
      <Card><WeightDial /><Dial label="Distance" unit="km" min={1} max={42} step={0.5} value={km} onChange={setKm} /><Dial label="Time" unit="min" min={5} max={300} step={1} value={min} onChange={(v) => setMin(Math.round(v))} /></Card>
      <Card i={1} style={{ marginTop: 18 }}>
        <div className="kpis"><Kpi value={fmtPace(pace)} label="min per km" /><Kpi value={speed} dec={1} label="km per hour" /><Kpi value={Math.round(km * p.weightKg)} label="kcal burned" /></div>
        <h3 style={{ marginTop: 16 }}>If you keep this fitness</h3>
        {[[5, "5 km"], [10, "10 km"], [21.1, "Half marathon"], [42.2, "Marathon"]].map(([d, n]) => <div className="tipli" key={String(n)}><i style={{ background: "#BDEBF2" }}>🏃</i><span><b>{n}</b> <span className="muted small">· {fmtT(racePredict(km, min, d as number))}</span></span></div>)}
      </Card>
      <Evidence>Race predictions use Riegel&apos;s formula (T2 = T1 × (D2 ÷ D1)^1.06). Running energy ≈ 1 kcal per kg per km.</Evidence>
    </>
  );
}

export default function Fitness() {
  const [tab, setTab] = useState<"lift" | "run">("lift");
  return (
    <>
      <PageHead eyebrow="Gym & running" title="Lift &" em="run" sub="Estimate your one-rep max for the gym, or work out your running pace and race times." />
      <div style={{ marginBottom: 14 }}><Seg full value={tab} onChange={setTab} options={[{ value: "lift", label: "Gym 1RM" }, { value: "run", label: "Running pace" }]} /></div>
      {tab === "lift" ? <Lift /> : <Run />}
      <Note style={{ marginTop: 18 }}>These are estimates. Build up slowly and see a coach if you are new.</Note>
    </>
  );
}
