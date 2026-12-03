"use client";
import type { ReactElement } from "react";
import { motion } from "framer-motion";
import { CUTOFFS, type Cutoff } from "../lib/calc";
import { BMI_META } from "../data/content";
import { useAnimatedValue } from "../lib/hooks";

const SEG_COLORS = [BMI_META.under.color, BMI_META.ok.color, BMI_META.over.color, BMI_META.obese.color];
const pt = (b: number, r: number): [number, number] => { const th = Math.PI * (1 - (Math.min(40, Math.max(12, b)) - 12) / 28); return [120 + r * Math.cos(th), 125 - r * Math.sin(th)]; };
const arc = (a: number, b: number, r: number) => { const [x0, y0] = pt(a + 0.12, r), [x1, y1] = pt(b - 0.12, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };

export function Gauge({ bmi, cutoff }: { bmi: number; cutoff: Cutoff }) {
  const [c1, c2] = CUTOFFS[cutoff];
  const frac = (Math.min(40, Math.max(12, bmi)) - 12) / 28;
  const angle = useAnimatedValue(-90 + 180 * frac, { spring: true });
  const segs: [number, number, string][] = [[12, 18.5, SEG_COLORS[0]], [18.5, c1, SEG_COLORS[1]], [c1, c2, SEG_COLORS[2]], [c2, 40, SEG_COLORS[3]]];
  return (
    <svg className="gauge" viewBox="0 0 240 150" role="img" aria-label={`BMI gauge showing ${bmi.toFixed(1)}`}>
      {segs.map(([a, b, c], i) => <motion.path key={i + "-" + cutoff} d={arc(a, b, 90)} stroke={c} strokeWidth="22" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: i * 0.12, ease: "easeOut" }} />)}
      {[18.5, c1, c2].map((b) => { const [x, y] = pt(b, 108); return <text key={b} x={x} y={y + 3} textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" opacity=".8">{b}</text>; })}
      <g transform={`rotate(${angle} 120 125)`}><path d="M116 125L120 48L124 125Z" fill="#fff" stroke="#11271c" strokeWidth="2.5" strokeLinejoin="round" /></g>
      <circle cx="120" cy="125" r="11" fill="#C8F169" stroke="#11271c" strokeWidth="3" />
    </svg>
  );
}

export type Mood = "cheer" | "happy" | "meh" | "care";
export function Mascot({ mood, size = 78 }: { mood: Mood; size?: number }) {
  const mouth: Record<Mood, ReactElement> = {
    cheer: <path d="M32 58Q50 86 68 58Z" fill="#FF7A59" stroke="#11271c" strokeWidth="3.5" strokeLinejoin="round" />,
    happy: <path d="M34 60Q50 76 66 60" fill="none" stroke="#11271c" strokeWidth="3.5" strokeLinecap="round" />,
    meh: <path d="M38 67L62 67" stroke="#11271c" strokeWidth="3.5" strokeLinecap="round" />,
    care: <path d="M36 69Q50 58 64 69" fill="none" stroke="#11271c" strokeWidth="3.5" strokeLinecap="round" />,
  };
  return (
    <motion.svg key={mood} viewBox="0 0 100 100" width={size} height={size} style={{ flex: "none" }} initial={{ scale: 0.6, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 10 }} aria-hidden>
      <motion.g animate={{ y: [0, -2, 0] }} transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}>
        <circle cx="50" cy="52" r="42" fill="#fff" stroke="#11271c" strokeWidth="4" />
        <circle cx="50" cy="52" r="33" fill="none" stroke="#e9dcc3" strokeWidth="2.5" />
        <path d="M50 10c-2-8 6-10 12-8-1 7-6 11-12 8z" fill="#1B9B63" stroke="#11271c" strokeWidth="2.5" strokeLinejoin="round" />
        <g className="blink"><ellipse cx="36" cy="46" rx="5" ry="6.5" fill="#11271c" /><ellipse cx="64" cy="46" rx="5" ry="6.5" fill="#11271c" /></g>
        {mood === "care" && <path d="M27 33L42 38M73 33L58 38" stroke="#11271c" strokeWidth="3" strokeLinecap="round" />}
        <circle cx="27" cy="58" r="6" fill="#F59BBB" opacity=".7" /><circle cx="73" cy="58" r="6" fill="#F59BBB" opacity=".7" />
        {mouth[mood]}
      </motion.g>
      {mood === "cheer" && <><motion.path d="M10 20l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#FFC83D" stroke="#11271c" strokeWidth="1.5" animate={{ scale: [1, 1.3, 1], rotate: [0, 20, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} style={{ transformOrigin: "10px 26px" }} />
        <motion.path d="M90 14l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#3CCBDD" stroke="#11271c" strokeWidth="1.5" animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 1.3, delay: 0.4 }} style={{ transformOrigin: "90px 20px" }} /></>}
    </motion.svg>
  );
}

/** Height-weight chart with healthy band and a springy dot. */
export function HwChart({ h, w, cutoff }: { h: number; w: number; cutoff: Cutoff }) {
  const [c1, c2] = CUTOFFS[cutoff];
  const X = (hh: number) => 38 + ((hh - 140) / 60) * 262;
  const Y = (ww: number) => 172 - ((Math.min(130, Math.max(35, ww)) - 35) / 95) * 160;
  const hs: number[] = []; for (let x = 140; x <= 200; x += 5) hs.push(x);
  const band = (b0: number, b1: number, col: string) => {
    const up = hs.map((x) => `${X(x).toFixed(1)},${Y(b1 * (x / 100) ** 2).toFixed(1)}`);
    const lo = hs.slice().reverse().map((x) => `${X(x).toFixed(1)},${Y(b0 * (x / 100) ** 2).toFixed(1)}`);
    return <polygon points={up.concat(lo).join(" ")} fill={col} opacity=".9" />;
  };
  const cx = X(Math.min(200, Math.max(140, h))), cy = Y(w);
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label="Height and weight chart" style={{ width: "100%", height: "auto" }}>
      <rect x="38" y="12" width="262" height="160" rx="6" fill="#fff" />
      {band(0, 18.5, "#a8cdf5")}{band(18.5, c1, "#7BE495")}{band(c1, c2, "#FFE08A")}{band(c2, 99, "#FFB0A8")}
      <rect x="38" y="12" width="262" height="160" rx="6" fill="none" stroke="#11271c" strokeWidth="2.5" />
      {[150, 170, 190].map((x) => <text key={x} x={X(x)} y="190" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5f6d64">{x}</text>)}
      {[40, 70, 100, 130].map((y) => <text key={y} x="34" y={Y(y) + 3} textAnchor="end" fontSize="10" fontWeight="700" fill="#5f6d64">{y}{y === 130 ? " kg" : ""}</text>)}
      <text x="300" y="198" textAnchor="end" fontSize="9" fontWeight="700" fill="#5f6d64">height (cm) →</text>
      <motion.g animate={{ x: cx, y: cy }} transition={{ type: "spring", stiffness: 200, damping: 16 }}>
        <motion.circle r="11" fill="#fff" opacity=".6" animate={{ r: [9, 13, 9] }} transition={{ repeat: Infinity, duration: 1.8 }} />
        <circle r="7" fill="#11271c" stroke="#fff" strokeWidth="2.5" />
      </motion.g>
    </svg>
  );
}

export const Logo = ({ size = 34 }: { size?: number }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden><circle cx="32" cy="32" r="29" fill="#0B3D2A" stroke="#11271c" strokeWidth="3" /><circle cx="32" cy="32" r="20" fill="#FFF6E5" /><circle cx="25" cy="27" r="7" fill="#FFC83D" /><circle cx="39" cy="37" r="7" fill="#FF7A59" /><circle cx="38" cy="22" r="4" fill="#3CCBDD" /></svg>
);
