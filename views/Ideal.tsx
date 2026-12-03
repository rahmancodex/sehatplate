"use client";
import { Card, Evidence, Note, PageHead } from "../components/ui";
import { HeightDial, SexSeg, WeightDial } from "../components/ProfileDials";
import { healthyRange, idealWeights } from "../lib/calc";
import { useStore } from "../store/useStore";
import { motion } from "framer-motion";

export default function Ideal() {
  const { profile: p } = useStore();
  const rows = idealWeights(p.sex, p.heightCm), range = healthyRange(p.heightCm, p.cutoff);
  const avg = rows.reduce((a, r) => a + r.kg, 0) / rows.length;
  const max = Math.max(...rows.map((r) => r.kg), p.weightKg) * 1.05;
  return (
    <>
      <PageHead eyebrow="Ideal weight" title="What should I" em="weigh?" sub="Four classic formulas plus the healthy-BMI range for your height." />
      <div className="grid g2">
        <Card><SexSeg /><HeightDial /><WeightDial /></Card>
        <Card i={1}>
          <h3>Your target zone</h3>
          <div className="resbig">{range.lo}-{range.hi}<small>kg healthy BMI range ({p.cutoff === "asia" ? "South Asian" : "WHO"})</small></div>
          <p className="small muted" style={{ marginTop: 8 }}>Average of the four formulas: <b>{avg.toFixed(1)} kg</b>. You are at <b>{p.weightKg} kg</b>.</p>
        </Card>
      </div>
      <Card i={2} style={{ marginTop: 18 }}>
        <h3>Formulas</h3>
        {rows.map((r, i) => (
          <div key={r.name} style={{ marginBottom: 12 }}>
            <div className="row" style={{ justifyContent: "space-between" }}><b className="small">{r.name}</b><b>{r.kg.toFixed(1)} kg</b></div>
            <div className="bar" style={{ height: 14 }}><motion.i initial={{ width: 0 }} animate={{ width: (r.kg / max) * 100 + "%" }} transition={{ delay: i * 0.08, type: "spring", stiffness: 80, damping: 16 }} style={{ background: "#C8F169" }} /></div>
          </div>
        ))}
        <div className="row" style={{ justifyContent: "space-between" }}><b className="small">You today</b><b>{p.weightKg} kg</b></div>
        <div className="bar" style={{ height: 14 }}><motion.i initial={{ width: 0 }} animate={{ width: (p.weightKg / max) * 100 + "%" }} style={{ background: "#FF7A59" }} /></div>
      </Card>
      <Note style={{ marginTop: 18 }}>These formulas only use height and sex. Muscle, frame size and age matter too, so treat them as a rough guide, and use BMI plus waist size together.</Note>
      <Evidence>Devine 1974, Robinson 1983, Miller 1983, Hamwi 1964 (as summarised in Pai &amp; Paloucek, Ann Pharmacother 2000).</Evidence>
    </>
  );
}
