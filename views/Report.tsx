"use client";
import { useState } from "react";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from "recharts";
import { Download, FileDown } from "lucide-react";
import { AnimatedNumber, Btn, Card, Dial, Evidence, Note, PageHead, Seg, party, toast } from "../components/ui";
import { useDefaults } from "../components/ProfileDials";
import { ShareBar, type ShareData } from "../components/share";
import { bmi as calcBmi, healthScore, whtr } from "../lib/calc";
import { buildReport } from "../lib/report";
import { csvForDays } from "../lib/csv";
import { addDays, todayIso, useStore } from "../store/useStore";

export default function Report() {
  const s = useStore();
  const { profile: p, setProfile, days, goal } = s;
  useDefaults({ activityMinWeek: 90, sleepHours: 7, sugaryDrinksPerDay: 1, fruitVegPerDay: 3 });
  const [busy, setBusy] = useState(false);
  const last7 = Array.from({ length: 7 }, (_, i) => days[addDays(todayIso(), -i)]).filter(Boolean);
  const waterAvgPct = last7.length ? (last7.reduce((a, d) => a + (d?.water ?? 0), 0) / last7.length / goal.water) * 100 : undefined;
  const sc = healthScore({ bmi: calcBmi(p.weightKg, p.heightCm), cutoff: p.cutoff, whtr: p.waistCm ? whtr(p.waistCm, p.heightCm) : undefined, activityMinWeek: p.activityMinWeek ?? 90, sleepHours: p.sleepHours ?? 7, sugaryDrinksPerDay: p.sugaryDrinksPerDay ?? 1, fruitVegPerDay: p.fruitVegPerDay ?? 3, waterAvgPct });
  const data = sc.axes.map((a) => ({ axis: a.label, v: a.score ?? 0 }));
  const label = sc.total >= 80 ? "Excellent" : sc.total >= 60 ? "Good" : sc.total >= 40 ? "Getting there" : "Needs attention";
  const color = sc.total >= 80 ? "#7BE495" : sc.total >= 60 ? "#C8F169" : sc.total >= 40 ? "#FFC83D" : "#FF9F6B";
  const missing = sc.axes.filter((a) => a.score == null).map((a) => a.label);

  const pdf = async () => {
    setBusy(true);
    try {
      let bp: { sys: number; dia: number } | undefined;
      try { const r = localStorage.getItem("sehatplate.bp"); if (r) bp = JSON.parse(r); } catch { /* ignore */ }
      const doc = await buildReport({ version: 2, profile: p, goal, days, weightLog: s.weightLog }, { bp });
      doc.save("SehatPlate-health-report.pdf"); party(60); toast("Report downloaded");
    } catch (e) { console.error(e); toast("Couldn't build the PDF on this browser"); } finally { setBusy(false); }
  };
  const csv = () => {
    const b = new Blob([csvForDays(days)], { type: "text/csv" }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "sehatplate-diary.csv"; a.click(); toast("Diary exported");
  };
  const share: ShareData = {
    kicker: "My wellness score", big: String(sc.total), unit: "/ 100", pill: label, pillColor: color, line: `Based on ${sc.answered} of 7 health areas.`,
    stats: sc.axes.filter((a) => a.score != null).slice(0, 4).map((a) => [a.label, Math.round(a.score!) + ""] as [string, string]), text: `My SehatPlate wellness score is ${sc.total}/100. Get yours:`, file: "sehatplate-score.png",
  };
  return (
    <>
      <PageHead eyebrow="Health report" title="Your wellness" em="score" sub="Answer a few quick questions, then download a clean PDF report to keep or show your doctor." />
      <div className="grid g2">
        <Card className="dark" style={{ textAlign: "center" }}>
          <div className="bigscore"><AnimatedNumber value={sc.total} spring /></div>
          <div className="catpill" style={{ background: color }}>{label}</div>
          <div className="rec-chart tall"><ResponsiveContainer>
            <RadarChart data={data} outerRadius="68%"><PolarGrid stroke="#ffffff55" /><PolarAngleAxis dataKey="axis" tick={{ fill: "#fff", fontSize: 11, fontWeight: 700 }} />
              <Radar dataKey="v" stroke="#C8F169" strokeWidth={3} fill="#C8F169" fillOpacity={0.4} isAnimationActive /></RadarChart></ResponsiveContainer></div>
          {missing.length > 0 && <p className="hint" style={{ color: "#cfe3d7" }}>Not counted yet: {missing.join(", ")}. Add your waist on the Body page and log water in the Diary.</p>}
        </Card>
        <Card i={1}>
          <Dial label="Exercise per week" unit="min" min={0} max={420} step={15} value={p.activityMinWeek ?? 90} onChange={(v) => setProfile({ activityMinWeek: Math.round(v) })} alt="Goal: 150 minutes (WHO)" />
          <Dial label="Sleep per night" unit="h" min={3} max={12} step={0.5} value={p.sleepHours ?? 7} onChange={(v) => setProfile({ sleepHours: v })} />
          <Dial label="Sugary drinks per day" unit="cups" min={0} max={8} value={p.sugaryDrinksPerDay ?? 1} onChange={(v) => setProfile({ sugaryDrinksPerDay: Math.round(v) })} alt="Cola, juice, sweet chai, lassi" />
          <Dial label="Fruit and veg portions" unit="a day" min={0} max={10} value={p.fruitVegPerDay ?? 3} onChange={(v) => setProfile({ fruitVegPerDay: Math.round(v) })} alt="Goal: 5 portions" />
        </Card>
      </div>
      <Card i={2} style={{ marginTop: 18 }}>
        <h3>Download &amp; share</h3>
        <p className="small muted">The PDF has your BMI, calorie and macro targets, body measures, heart zones, 7-day diary table, weight log and sources.</p>
        <div className="acts"><Btn variant="or" onClick={pdf} disabled={busy}><FileDown size={18} /> {busy ? "Building…" : "Download PDF report"}</Btn><Btn variant="ghost" size="sm" onClick={csv}><Download size={16} /> Diary CSV</Btn></div>
        <ShareBar data={share} />
      </Card>
      <Note style={{ marginTop: 18 }}>Add your waist on the Body page and log a few diary days so your report is fuller. Hydration uses your last 7 days of water.</Note>
      <Evidence>Score is a simple educational summary (weight, waist, activity, sleep, sugar, produce, hydration), not a clinical tool.</Evidence>
    </>
  );
}
