"use client";
import { Card, Dial, Evidence, Note, PageHead, ScaleBar, AnimatedNumber } from "../components/ui";
import { BP_META } from "../data/content";
import { bpCategory } from "../lib/calc";
import { useStorage } from "../lib/useStorage";

export default function Bp() {
  const [bp, setBp] = useStorage("sehatplate.bp", { sys: 118, dia: 76 });
  const c = bpCategory(bp.sys, bp.dia), m = BP_META[c];
  return (
    <>
      <PageHead eyebrow="Blood pressure" title="Check your" em="reading" sub="Sit calmly for 5 minutes, arm at heart level, then enter the top and bottom numbers." />
      <div className="grid g2">
        <Card>
          <Dial label="Systolic (top)" unit="mmHg" min={80} max={220} value={bp.sys} onChange={(v) => setBp({ ...bp, sys: Math.round(v) })} />
          <Dial label="Diastolic (bottom)" unit="mmHg" min={50} max={140} value={bp.dia} onChange={(v) => setBp({ ...bp, dia: Math.round(v) })} />
        </Card>
        <Card i={1} style={{ textAlign: "center" }}>
          <div className="resbig"><AnimatedNumber value={bp.sys} />/<AnimatedNumber value={bp.dia} /></div>
          <div className="catpill" style={{ background: m.color }}>{m.name}</div>
          <ScaleBar lo={90} hi={190} value={bp.sys} segs={[[90, 120, "#7BE495"], [120, 130, "#B8F08A"], [130, 140, "#FFC83D"], [140, 180, "#FF9F6B"], [180, 190, "#FF7A7A"]]} />
          <p style={{ marginTop: 10, fontWeight: 600 }}>{m.text}</p>
        </Card>
      </div>
      <Note style={{ marginTop: 18 }}>One reading is not a diagnosis. Measure on several days, and share the pattern with a doctor.</Note>
      <Evidence>Categories: 2017 ACC/AHA guideline. Pakistanis eat a lot of salt in pickles, chips and namkeen, so cutting salt helps.</Evidence>
    </>
  );
}
