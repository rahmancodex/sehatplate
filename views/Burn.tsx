"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, Dial, Evidence, PageHead, Seg, AnimatedNumber } from "../components/ui";
import { WeightDial } from "../components/ProfileDials";
import { ACTIVITIES } from "../data/content";
import { FOODS } from "../data/foods";
import { kcalBurned, minutesToBurn } from "../lib/calc";
import { useStore } from "../store/useStore";

export default function Burn() {
  const { profile } = useStore();
  const [tab, setTab] = useState<"food" | "act">("food");
  const [act, setAct] = useState<(typeof ACTIVITIES)[number]["id"]>("walk");
  const [mins, setMins] = useState(30);
  const [food, setFood] = useState("chicken-biryani");
  const [q, setQ] = useState("");
  const sorted = useMemo(() => [...FOODS].sort((a, b) => a.name.localeCompare(b.name)), []);
  const f = FOODS.find((x) => x.id === food) ?? sorted[0];
  const a = ACTIVITIES.find((x) => x.id === act)!;
  return (
    <>
      <PageHead eyebrow="Energy" title="Calorie" em="burn" sub="How long to work off that plate? Uses MET values, so heavier bodies burn more." />
      <Card><WeightDial /><Seg full value={tab} onChange={setTab} options={[{ value: "food", label: "Burn off a food" }, { value: "act", label: "Activity → calories" }]} /></Card>
      {tab === "food" ? (
        <>
          <Card i={1} style={{ marginTop: 18 }}>
            <label className="f">Pick a food</label>
            <input className="in" type="search" placeholder="Search: biryani, samosa, chai…" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="fchips">{(q.trim() ? sorted.filter((x) => x.name.toLowerCase().includes(q.trim().toLowerCase())) : sorted.filter((x) => ["chicken-biryani", "samosa-aloo", "gol-gappay", "halwa-puri-2-puri-halwa", "pepsi-regular", "jalebi", "chicken-karahi", "french-fries"].includes(x.id))).slice(0, 10).map((x) => <button key={x.id} className={"chip" + (x.id === f.id ? " on" : "")} onClick={() => setFood(x.id)}>{x.name}</button>)}</div>
            <div className="resbig" style={{ marginTop: 14 }}><AnimatedNumber value={f.kcal} /><small>kcal · {f.serving}</small></div>
          </Card>
          <div className="grid g2" style={{ marginTop: 18 }}>
            {ACTIVITIES.map((x, i) => { const m = minutesToBurn(f.kcal, x.met, profile.weightKg); return (
              <motion.div key={x.id} className="pfood" style={{ margin: 0, ["--c" as string]: "#FFE08A" }} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                <div className="em">{x.emoji}</div><div className="n"><b>{x.name}</b><span>MET {x.met}</span></div><div className="q">{Math.round(m)}<small>minutes</small></div>
              </motion.div>); })}
          </div>
        </>
      ) : (
        <Card i={1} style={{ marginTop: 18 }}>
          <div className="selchip">{ACTIVITIES.map((x) => <button key={x.id} className={"chip" + (x.id === act ? " on" : "")} onClick={() => setAct(x.id)}>{x.emoji} {x.name}</button>)}</div>
          <Dial label="Duration" unit="min" min={5} max={180} step={5} value={mins} onChange={(v) => setMins(Math.round(v))} />
          <div className="resbig"><AnimatedNumber value={kcalBurned(a.met, profile.weightKg, mins)} /><small>kcal burned</small></div>
        </Card>
      )}
      <Evidence>kcal = MET × weight (kg) × hours. MET values rounded from the Compendium of Physical Activities (Ainsworth et al.). Estimates only.</Evidence>
    </>
  );
}
