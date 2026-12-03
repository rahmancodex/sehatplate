"use client";
import { useState } from "react";
import { ChoiceCards, Card, Evidence, Note, PageHead, ScaleBar, Seg, AnimatedNumber } from "../components/ui";
import { AgeDial, SexSeg, useDefaults } from "../components/ProfileDials";
import { ShareBar, type ShareData } from "../components/share";
import { idrs } from "../lib/calc";
import { useStore } from "../store/useStore";

const LV = { low: ["#7BE495", "Low risk", "Keep your waist in range, stay active and re-check once a year."], moderate: ["#FFC83D", "Moderate risk", "Get a fasting blood sugar or HbA1c test and start walking daily."], high: ["#FF7A7A", "High risk", "Please get a blood sugar test (fasting or HbA1c) soon and speak to a doctor."] } as const;

export default function Diabetes() {
  const { profile: p, setProfile } = useStore();
  useDefaults({ waistCm: 85, age: 20 });
  const [act, setAct] = useState<0 | 10 | 20 | 30>(20);
  const [fam, setFam] = useState<0 | 10 | 20>(0);
  const age = p.age ?? 20, waist = p.waistCm ?? 85;
  const r = idrs(p.sex, age, waist, act, fam), [c, name, tip] = LV[r.level];
  const share: ShareData = { kicker: "Diabetes risk score", big: String(r.score), unit: "/ 100", pill: name, pillColor: c, line: tip, stats: [["Age", String(age)], ["Waist", `${waist} cm`]], text: `My diabetes risk score is ${r.score}/100 (${name}). Check yours:`, file: "sehatplate-diabetes.png" };
  return (
    <>
      <PageHead eyebrow="Diabetes risk" title="Know your" em="risk" sub="The Indian Diabetes Risk Score was built for South Asians. It is a screening guide, not a diagnosis." />
      <div className="grid g2">
        <Card>
          <SexSeg /><AgeDial min={15} max={90} />
          <div className="field"><label className="f">Waist (cm)</label>
            <input className="in" inputMode="numeric" value={waist} onChange={(e) => { const v = parseInt(e.target.value || "0"); if (v >= 40 && v <= 200) setProfile({ waistCm: v }); }} /></div>
          <div className="field"><label className="f">Daily activity</label>
            <ChoiceCards value={act} onChange={setAct} options={[{ value: 0, icon: "🏋️", title: "Very active", desc: "Hard exercise or physical work" }, { value: 10, icon: "🚶", title: "Moderate", desc: "Regular walking, light work" }, { value: 20, icon: "🧘", title: "Mild", desc: "Little exercise" }, { value: 30, icon: "🪑", title: "Sitting", desc: "Mostly sitting all day" }]} /></div>
          <div className="field"><label className="f">Family history of diabetes</label>
            <Seg full value={fam} onChange={setFam} options={[{ value: 0, label: "None" }, { value: 10, label: "One parent" }, { value: 20, label: "Both" }]} /></div>
        </Card>
        <Card i={1} style={{ textAlign: "center" }}>
          <div className="bigscore"><AnimatedNumber value={r.score} spring /></div>
          <div className="catpill" style={{ background: c }}>{name}</div>
          <ScaleBar lo={0} hi={100} value={r.score} segs={[[0, 30, "#7BE495"], [30, 60, "#FFC83D"], [60, 100, "#FF7A7A"]]} />
          <p style={{ fontWeight: 600 }}>{tip}</p>
          <ShareBar data={share} />
        </Card>
      </div>
      <Note style={{ marginTop: 18 }}>Under 30 is low, 30 to 50 moderate, 60 or more high. Only a blood test can tell if you have diabetes.</Note>
      <Evidence>Mohan V et al., Indian Diabetes Risk Score, J Assoc Physicians India 2005.</Evidence>
    </>
  );
}
