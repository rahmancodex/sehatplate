"use client";
import { useState } from "react";
import { Card, Dial, Evidence, Kpi, PageHead, AnimatedNumber, Meter } from "../components/ui";
import { HeightDial, SexSeg, WeightDial } from "../components/ProfileDials";
import { stepsToKm, strideCm, walkKcal } from "../lib/calc";
import { useStore } from "../store/useStore";

export default function Steps() {
  const { profile: p } = useStore();
  const [steps, setSteps] = useState(8000);
  const stride = strideCm(p.sex, p.heightCm), km = stepsToKm(steps, stride), kcal = walkKcal(km, p.weightKg), mins = Math.round((km / 5) * 60);
  return (
    <>
      <PageHead eyebrow="Walking" title="Steps to" em="km & kcal" sub="Turn your phone's step count into distance, time and calories." />
      <div className="grid g2">
        <Card><Dial label="Steps today" unit="steps" min={1000} max={30000} step={500} value={steps} onChange={(v) => setSteps(Math.round(v))} /><SexSeg /><HeightDial /><WeightDial /></Card>
        <Card i={1}>
          <div className="resbig"><AnimatedNumber value={km} decimals={1} /><small>km</small></div>
          <div className="kpis" style={{ margin: "14px 0" }}><Kpi value={Math.round(kcal)} label="kcal burned" /><Kpi value={mins} label="min at 5 km/h" /><Kpi value={Math.round(stride)} label="stride cm" /></div>
          <div className="small" style={{ marginBottom: 6 }}><b>{Math.round((steps / 7000) * 100)}%</b> of a 7,000-step daily target</div>
          <Meter pct={(steps / 7000) * 100} color={steps >= 7000 ? "#7BE495" : "#FFC83D"} />
        </Card>
      </div>
      <Evidence>Stride ≈ 0.415 × height (men), 0.413 × height (women). Walking energy ≈ 0.57 kcal per kg per km. Around 7,000 to 8,000 steps a day is linked to lower death risk (Paluch et al., Lancet Public Health 2022).</Evidence>
    </>
  );
}
