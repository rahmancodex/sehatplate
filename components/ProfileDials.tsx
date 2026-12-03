"use client";
import { useEffect } from "react";
import { Dial, Seg } from "./ui";
import type { Profile } from "../lib/schema";
import { useStore } from "../store/useStore";

const LB = 2.20462;
const r1 = (n: number) => Math.round(n * 10) / 10;

export function HeightDial() {
  const { profile, setProfile } = useStore();
  const cm = profile.heightCm;
  const totalIn = cm / 2.54, ft = Math.floor(totalIn / 12), inch = Math.round(totalIn - ft * 12);
  const unit = (
    <Seg value={profile.heightUnit} onChange={(v) => setProfile({ heightUnit: v })} options={[{ value: "cm", label: "cm" }, { value: "ft", label: "ft" }]} />
  );
  if (profile.heightUnit === "ft") {
    const set = (f: number, i: number) => setProfile({ heightCm: Math.min(250, Math.max(100, Math.round((f * 12 + i) * 2.54))) });
    return (
      <div className="dial">
        <div className="dh">
          <div>
            <label className="f" style={{ margin: 0 }}>Height</label>
            <div className="two" style={{ marginTop: 6 }}>
              <label className="row" style={{ gap: 6 }}><input className="in" inputMode="numeric" aria-label="Feet" value={ft} onChange={(e) => { const f = parseInt(e.target.value || "0"); if (f >= 3 && f <= 8) set(f, inch); }} /><b>ft</b></label>
              <label className="row" style={{ gap: 6 }}><input className="in" inputMode="numeric" aria-label="Inches" value={inch} onChange={(e) => { const i = parseInt(e.target.value || "0"); if (i >= 0 && i <= 11) set(ft, i); }} /><b>in</b></label>
            </div>
          </div>
          {unit}
        </div>
        <input type="range" aria-label="Height slider" min={120} max={220} value={Math.min(220, Math.max(120, cm))} style={{ ["--p" as string]: ((cm - 120) / 100) * 100 + "%" }} onChange={(e) => setProfile({ heightCm: parseInt(e.target.value) })} />
        <div className="alt">{cm} cm</div>
      </div>
    );
  }
  return <Dial label="Height" unit="cm" min={120} max={220} value={cm} onChange={(v) => setProfile({ heightCm: Math.round(v) })} extra={unit} alt={`${ft} ft ${inch} in`} />;
}

export function WeightDial() {
  const { profile, setProfile } = useStore();
  const kg = profile.weightKg;
  const unit = <Seg value={profile.weightUnit} onChange={(v) => setProfile({ weightUnit: v })} options={[{ value: "kg", label: "kg" }, { value: "lb", label: "lb" }]} />;
  if (profile.weightUnit === "lb")
    return <Dial label="Weight" unit="lb" min={66} max={440} value={r1(kg * LB)} onChange={(v) => setProfile({ weightKg: r1(v / LB) })} extra={unit} alt={`${r1(kg)} kg`} />;
  return <Dial label="Weight" unit="kg" min={30} max={200} step={0.5} value={kg} onChange={(v) => setProfile({ weightKg: r1(v) })} extra={unit} alt={`${r1(kg * LB)} lb`} />;
}

export function SexSeg() {
  const { profile, setProfile } = useStore();
  return (
    <div className="field"><label className="f">Sex (for the formula)</label>
      <Seg full value={profile.sex} onChange={(v) => setProfile({ sex: v })} options={[{ value: "m", label: "Male" }, { value: "f", label: "Female" }]} /></div>
  );
}

export function AgeDial({ min = 10, max = 90 }: { min?: number; max?: number }) {
  const { profile, setProfile } = useStore();
  return <Dial label="Age" unit="years" min={min} max={max} value={profile.age ?? 20} onChange={(v) => setProfile({ age: Math.round(v) })} />;
}

/** Saves the values a page shows by default, so reports and other tools use the same numbers. */
export function useDefaults(d: Partial<Profile>) {
  const { profile, setProfile } = useStore();
  useEffect(() => {
    const missing: Partial<Profile> = {};
    for (const k of Object.keys(d) as (keyof Profile)[]) if (profile[k] === undefined) (missing as Record<string, unknown>)[k] = d[k];
    if (Object.keys(missing).length) setProfile(missing);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
