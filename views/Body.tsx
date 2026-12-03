"use client";
import { Card, Dial, Evidence, Note, PageHead, ScaleBar, Seg, AnimatedNumber } from "../components/ui";
import { SexSeg, useDefaults } from "../components/ProfileDials";
import { ShareBar, type ShareData } from "../components/share";
import { BF_RANGES, bfCategory, navyBodyFat, whr, whrRisk, whtr, whtrCategory } from "../lib/calc";
import { useStore } from "../store/useStore";
import { useState } from "react";

const TONE = { ok: ["#7BE495", "Healthy"], raised: ["#FFC83D", "Raised"], high: ["#FF7A7A", "High"] } as const;

export default function Body() {
  const { profile: p, setProfile } = useStore();
  useDefaults({ waistCm: 85, neckCm: 38, hipCm: 95 });
  const [tab, setTab] = useState<"whtr" | "fat" | "whr">("whtr");
  const waist = p.waistCm ?? 85, neck = p.neckCm ?? 38, hip = p.hipCm ?? 95;
  const wh = whtr(waist, p.heightCm), wc = whtrCategory(wh);
  const bf = navyBodyFat(p.sex, p.heightCm, neck, waist, hip), bfc = Number.isFinite(bf) ? bfCategory(p.sex, bf) : "–";
  const hr = whr(waist, hip), hc = whrRisk(p.sex, hr);
  const share: ShareData = { kicker: "My body check", big: wh.toFixed(2), unit: "waist ÷ height", pill: TONE[wc][1], pillColor: TONE[wc][0], line: wc === "ok" ? "Waist under half my height. 🎯" : "Keep your waist under half your height.", stats: [["Waist", `${waist} cm`], ["Height", `${p.heightCm} cm`], ["Body fat", Number.isFinite(bf) ? bf.toFixed(0) + "%" : "–"], ["Hip ratio", hr.toFixed(2)]], text: `My waist-to-height ratio is ${wh.toFixed(2)}. Try it on SehatPlate:`, file: "sehatplate-body.png" };
  const bfSegs = BF_RANGES[p.sex].map(([a, b], i) => [a, b, ["#BDEBF2", "#7BE495", "#B8F08A", "#FFC83D", "#FF7A7A"][i]] as [number, number, string]);
  return (
    <>
      <PageHead eyebrow="Body check" title="Beyond" em="BMI" sub="Where you carry fat matters. Measure at the belly button with a soft tape, relaxed breath out." />
      <Card>
        <SexSeg />
        <Dial label="Waist" unit="cm" min={50} max={160} value={waist} onChange={(v) => setProfile({ waistCm: Math.round(v) })} alt={`${(waist / 2.54).toFixed(1)} inches`} />
        <Dial label="Neck" unit="cm" min={25} max={55} value={neck} onChange={(v) => setProfile({ neckCm: Math.round(v) })} />
        <Dial label="Hip" unit="cm" min={60} max={160} value={hip} onChange={(v) => setProfile({ hipCm: Math.round(v) })} />
      </Card>
      <div style={{ margin: "18px 0 10px" }}><Seg full value={tab} onChange={setTab} options={[{ value: "whtr", label: "Waist ÷ height" }, { value: "fat", label: "Body fat" }, { value: "whr", label: "Waist ÷ hip" }]} /></div>
      {tab === "whtr" && <Card><h3>Waist-to-height ratio</h3><div className="resbig"><AnimatedNumber value={wh} decimals={2} /></div>
        <ScaleBar lo={0.35} hi={0.75} value={wh} segs={[[0.35, 0.5, "#7BE495"], [0.5, 0.6, "#FFC83D"], [0.6, 0.75, "#FF7A7A"]]} />
        <Note tone={wc === "ok" ? "g" : "y"}>{TONE[wc][1]}. Keep your waist under <b>half your height</b> ({Math.round(p.heightCm / 2)} cm for you).</Note><ShareBar data={share} /></Card>}
      {tab === "fat" && <Card><h3>Body fat (US Navy method)</h3><div className="resbig">{Number.isFinite(bf) ? <AnimatedNumber value={bf} decimals={1} /> : "–"}<small>% · {bfc}</small></div>
        <ScaleBar lo={BF_RANGES[p.sex][0][0]} hi={BF_RANGES[p.sex][4][1]} value={Number.isFinite(bf) ? bf : 0} segs={bfSegs} />
        <p className="small muted">An estimate within a few percent. Waist must be larger than neck for the formula to work.</p></Card>}
      {tab === "whr" && <Card><h3>Waist-to-hip ratio</h3><div className="resbig"><AnimatedNumber value={hr} decimals={2} /><small>{TONE[hc][1]}</small></div>
        <ScaleBar lo={0.65} hi={1.15} value={hr} segs={p.sex === "m" ? [[0.65, 0.9, "#7BE495"], [0.9, 1, "#FFC83D"], [1, 1.15, "#FF7A7A"]] : [[0.65, 0.85, "#7BE495"], [0.85, 0.9, "#FFC83D"], [0.9, 1.15, "#FF7A7A"]]} />
        <p className="small muted">WHO risk lines: men 0.90 and 1.00, women 0.85 and 0.90.</p></Card>}
      <Evidence>Waist-to-height under 0.5 is the NICE (UK) rule of thumb. Navy body fat: Hodgdon &amp; Beckett 1984. Estimates only.</Evidence>
    </>
  );
}
