"use client";
import { Card, Dial, Evidence, Kpi, Note, PageHead, ScaleBar } from "../components/ui";
import { HeightDial, SexSeg, WeightDial, useDefaults } from "../components/ProfileDials";
import { ShareBar, type ShareData } from "../components/share";
import { bfCategory, bri, bsa, ffmi, leanMass, navyBodyFat } from "../lib/calc";
import { useStore } from "../store/useStore";

export default function Composition() {
  const { profile: p, setProfile } = useStore();
  useDefaults({ waistCm: 85, neckCm: 38, hipCm: 95 });
  const waist = p.waistCm ?? 85, neck = p.neckCm ?? 38, hip = p.hipCm ?? 95;
  const bf = navyBodyFat(p.sex, p.heightCm, neck, waist, hip), ok = Number.isFinite(bf);
  const lbm = ok ? p.weightKg * (1 - bf / 100) : leanMass(p.sex, p.weightKg, p.heightCm);
  const fat = p.weightKg - lbm, r = bri(waist, p.heightCm), f = ffmi(lbm, p.heightCm);
  const share: ShareData = { kicker: "My body composition", big: ok ? bf.toFixed(0) : "–", unit: "% body fat", pill: ok ? bfCategory(p.sex, bf) : "Add measures", pillColor: "#F8C9A0", line: `About ${lbm.toFixed(0)} kg lean mass and ${fat.toFixed(0)} kg fat.`, stats: [["Lean mass", `${lbm.toFixed(1)} kg`], ["Fat mass", `${fat.toFixed(1)} kg`], ["Body surface", `${bsa(p.weightKg, p.heightCm).toFixed(2)} m²`], ["Roundness index", r.toFixed(1)]], text: `My body composition on SehatPlate: ${ok ? bf.toFixed(0) + "% body fat, " : ""}${lbm.toFixed(0)} kg lean mass.`, file: "sehatplate-composition.png", theme: "coral", emoji: "💪" };
  return (
    <>
      <PageHead eyebrow="Body composition" title="Lean mass &" em="fat mass" sub="How much of your weight is muscle, bone and water, and how much is fat. Uses your waist, neck and hip." />
      <div className="grid g2">
        <Card><SexSeg /><HeightDial /><WeightDial />
          <Dial label="Waist" unit="cm" min={50} max={160} value={waist} onChange={(v) => setProfile({ waistCm: Math.round(v) })} />
          <Dial label="Neck" unit="cm" min={25} max={55} value={neck} onChange={(v) => setProfile({ neckCm: Math.round(v) })} />
          {p.sex === "f" && <Dial label="Hip" unit="cm" min={60} max={160} value={hip} onChange={(v) => setProfile({ hipCm: Math.round(v) })} />}
        </Card>
        <Card i={1}>
          <div className="kpis"><Kpi value={ok ? bf : 0} dec={1} label="Body fat %" bg="#FFE0D3" /><Kpi value={lbm} dec={1} label="Lean kg" bg="#D8F7B0" /><Kpi value={fat} dec={1} label="Fat kg" bg="#FFE9A8" /></div>
          <div className="kpis" style={{ marginTop: 10 }}><Kpi value={bsa(p.weightKg, p.heightCm)} dec={2} label="Body surface m²" /><Kpi value={r} dec={1} label="Roundness index" /><Kpi value={f} dec={1} label="Lean mass index" /></div>
          <div style={{ marginTop: 18 }}><b className="small">Roundness index</b><ScaleBar lo={1} hi={12} value={r} segs={[[1, 3.4, "#7BE495"], [3.4, 5.5, "#FFC83D"], [5.5, 12, "#FF7A7A"]]} /></div>
          <ShareBar data={share} />
        </Card>
      </div>
      <Note style={{ marginTop: 18 }}>Lean mass index (lean kg per m²) of about 18 to 20 is typical for men who lift, and 14 to 17 for women. Roundness index under about 3.4 suggests lower risk (Thomas et al. 2013).</Note>
      <Evidence>Body fat: US Navy method. Fallback lean mass: Boer 1984. Body surface: Mosteller 1987. Roundness: Thomas et al., Obesity 2013. All are estimates.</Evidence>
    </>
  );
}
