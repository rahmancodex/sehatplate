"use client";
import { useState } from "react";
import { Card, Dial, Evidence, Kpi, PageHead, AnimatedNumber, Meter } from "../components/ui";
import { HeightDial, SexSeg, WeightDial } from "../components/ProfileDials";
import { FileDown } from "lucide-react";
import { buildStepsReport, LANDMARKS } from "../lib/stepsReport";
import { ShareBar, type ShareData } from "../components/share";
import { Btn, party, toast } from "../components/ui";
import { stepsToKm, strideCm, walkKcal } from "../lib/calc";
import { useStore } from "../store/useStore";

export default function Steps() {
  const { profile: p } = useStore();
  const [steps, setSteps] = useState(8000);
  const [goal, setGoal] = useState(8000);
  const stride = strideCm(p.sex, p.heightCm), km = stepsToKm(steps, stride), kcal = walkKcal(km, p.weightKg), mins = Math.round((km / 5) * 60);
  const yearKm = km * 365;
  const share: ShareData = { kicker: "My walking today", big: steps.toLocaleString("en-US"), unit: "steps", pill: `${km.toFixed(1)} km`, pillColor: "#3CCBDD", line: `${Math.round(kcal)} kcal burned. At this pace I walk ${Math.round(yearKm)} km a year.`, stats: [["Goal", goal.toLocaleString("en-US")], ["Time", `${mins} min`], ["Lahore to Islamabad", `${(yearKm / 375).toFixed(1)}x / yr`], ["Energy", `${Math.round(kcal)} kcal`]], text: `I walked ${steps} steps (${km.toFixed(1)} km) today. Track yours on SehatPlate:`, file: "sehatplate-steps.png", theme: "blue", emoji: "👟" };
  const pdf = async () => { try { const d = await buildStepsReport({ name: p.name, steps, goal, strideCm: stride, heightCm: p.heightCm, weightKg: p.weightKg, km, kcal, minutes: mins }); d.save("SehatPlate-steps-report.pdf"); party(50); toast("Steps report downloaded"); } catch { toast("Couldn't build the PDF here"); } };
  return (
    <>
      <PageHead eyebrow="Walking" title="Steps to" em="km & kcal" sub="Turn your phone's step count into distance, time and calories." />
      <div className="grid g2">
        <Card><Dial label="Daily goal" unit="steps" min={2000} max={25000} step={500} value={goal} onChange={(v) => setGoal(Math.round(v))} /><Dial label="Steps today" unit="steps" min={1000} max={30000} step={500} value={steps} onChange={(v) => setSteps(Math.round(v))} /><SexSeg /><HeightDial /><WeightDial /></Card>
        <Card i={1}>
          <div className="resbig"><AnimatedNumber value={km} decimals={1} /><small>km</small></div>
          <div className="kpis" style={{ margin: "14px 0" }}><Kpi value={Math.round(kcal)} label="kcal burned" /><Kpi value={mins} label="min at 5 km/h" /><Kpi value={Math.round(stride)} label="stride cm" /></div>
          <div className="small" style={{ marginBottom: 6 }}><b>{Math.round((steps / goal) * 100)}%</b> of your {goal.toLocaleString("en-US")}-step goal</div>
          <Meter pct={(steps / goal) * 100} color={steps >= goal ? "#7BE495" : "#FFC83D"} />
          <ShareBar data={share} extra={<Btn size="sm" variant="or" onClick={pdf}><FileDown size={16} /> Steps report PDF</Btn>} />
        </Card>
      </div>
      <Card i={2} style={{ marginTop: 18 }}><h3>How far is a year of this?</h3>{LANDMARKS.map((l) => <div key={l.name} style={{ marginBottom: 10 }}><div className="row" style={{ justifyContent: "space-between" }}><b className="small">{l.name}</b><span className="small muted">{l.km} km</span></div><Meter pct={(yearKm / l.km) * 100} color="#3CCBDD" h={12} /></div>)}<p className="hint">Bars show how much of each journey your steps cover in a year.</p></Card>
      <Evidence>Stride ≈ 0.415 × height (men), 0.413 × height (women). Walking energy ≈ 0.57 kcal per kg per km. Around 7,000 to 8,000 steps a day is linked to lower death risk (Paluch et al., Lancet Public Health 2022).</Evidence>
    </>
  );
}
