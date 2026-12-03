"use client";
import { useEffect, useId, useState, type ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { create } from "zustand";
import confetti from "canvas-confetti";
import { useAnimatedValue } from "../lib/hooks";

/* ---------- toast ---------- */
const useToastStore = create<{ msg: string; n: number; show: (m: string) => void }>((set) => ({ msg: "", n: 0, show: (m) => set((s) => ({ msg: m, n: s.n + 1 })) }));
export const toast = (m: string) => useToastStore.getState().show(m);
export function Toaster() {
  const { msg, n } = useToastStore();
  const [on, setOn] = useState(false);
  useEffect(() => { if (!n) return; setOn(true); const t = setTimeout(() => setOn(false), 2200); return () => clearTimeout(t); }, [n]);
  return <div className={"toast" + (on ? " on" : "")} role="status">{msg}</div>;
}

export const party = (count = 90) => {
  const colors = ["#C8F169", "#FF7A59", "#FFC83D", "#3CCBDD", "#F59BBB", "#8E6CEF"];
  confetti({ particleCount: count, spread: 80, origin: { y: 0.55 }, colors, disableForReducedMotion: true });
};

/* ---------- layout bits ---------- */
export const rise = { initial: { opacity: 0, y: 18, scale: 0.985 }, animate: { opacity: 1, y: 0, scale: 1 } };
export function Rise({ children, i = 0, className = "", ...rest }: { children: ReactNode; i?: number; className?: string } & HTMLMotionProps<"div">) {
  return <motion.div className={className} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.06, ease: [0.2, 0.9, 0.3, 1] }} {...rest}>{children}</motion.div>;
}
export function Card({ children, className = "", i = 0, tilt = false, ...r }: { children: ReactNode; className?: string; i?: number; tilt?: boolean } & HTMLMotionProps<"div">) {
  return <motion.div className={"card " + className} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-30px" }} transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.06, ease: [0.2, 0.9, 0.3, 1] }} whileHover={tilt ? { y: -3 } : undefined} {...r}>{children}</motion.div>;
}
export function PageHead({ eyebrow, title, em, after, sub }: { eyebrow: string; title?: string; em: string; after?: string; sub?: string }) {
  return (
    <motion.div className="vhead" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="vtitle">{title} <em>{em}</em>{after}</h1>
      {sub && <p className="vsub">{sub}</p>}
    </motion.div>
  );
}
export const Note = ({ children, tone = "y", style }: { children: ReactNode; tone?: "y" | "g"; style?: React.CSSProperties }) => <div className={"note" + (tone === "g" ? " g" : "")} style={style}>{children}</div>;
export const Evidence = ({ children }: { children: ReactNode }) => <p className="ev">{children}</p>;
export const Ext = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "var(--forest2)", fontWeight: 700 }}>{children}</a>;

export function Kpi({ value, label, dec = 0, bg, color }: { value: number | string; label: string; dec?: number; bg?: string; color?: string }) {
  return <div className="kpi" style={{ background: bg, color }}><b>{typeof value === "number" ? <AnimatedNumber value={value} decimals={dec} /> : value}</b><span>{label}</span></div>;
}

export function AnimatedNumber({ value, decimals = 0, className, spring = false }: { value: number; decimals?: number; className?: string; spring?: boolean }) {
  const v = useAnimatedValue(value, { spring });
  return <span className={className}>{v.toFixed(decimals)}</span>;
}

/* ---------- controls ---------- */
export interface Opt<T extends string | number> { value: T; label: ReactNode }
export function Seg<T extends string | number>({ value, onChange, options, full = false, className = "" }: { value: T; onChange: (v: T) => void; options: Opt<T>[]; full?: boolean; className?: string }) {
  const id = useId();
  return (
    <div className={`seg ${full ? "full" : ""} ${className}`} role="tablist">
      {options.map((o) => (
        <button key={String(o.value)} type="button" role="tab" aria-selected={o.value === value} className={o.value === value ? "on" : ""} onClick={() => onChange(o.value)}>
          {o.value === value && <motion.span layoutId={"seg" + id} className="segpill" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <span className="segtxt">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Btn({ children, variant = "dark", size, wide, ...r }: { variant?: "dark" | "or" | "li" | "ghost"; size?: "sm"; wide?: boolean } & HTMLMotionProps<"button">) {
  const cls = ["btn", variant === "or" ? "or" : variant === "li" ? "li" : variant === "ghost" ? "ghost" : "", size === "sm" ? "sm" : "", wide ? "wide" : ""].join(" ");
  return <motion.button whileTap={{ scale: 0.96, y: 3 }} whileHover={{ y: -1 }} className={cls} {...r}>{children}</motion.button>;
}

export function Dial({ label, unit, min, max, step = 1, value, onChange, alt, extra }: { label: string; unit: string; min: number; max: number; step?: number; value: number; onChange: (v: number) => void; alt?: ReactNode; extra?: ReactNode }) {
  const [txt, setTxt] = useState(String(value));
  const [focus, setFocus] = useState(false);
  useEffect(() => { if (!focus) setTxt(String(Math.round(value * 10) / 10)); }, [value, focus]);
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="dial">
      <div className="dh">
        <div>
          <label className="f" style={{ margin: 0 }}>{label}</label>
          <div className="dv">
            <input value={txt} inputMode="decimal" aria-label={label} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
              onChange={(e) => { setTxt(e.target.value); const v = parseFloat(e.target.value); if (!Number.isNaN(v) && v >= min && v <= max) onChange(v); }} />
            <span>{unit}</span>
          </div>
        </div>
        {extra}
      </div>
      <input type="range" aria-label={label + " slider"} min={min} max={max} step={step} value={Math.min(max, Math.max(min, value))} style={{ ["--p" as string]: pct + "%" }} onChange={(e) => onChange(parseFloat(e.target.value))} />
      {alt && <div className="alt">{alt}</div>}
    </div>
  );
}

/* ---------- graphics ---------- */
export function Donut({ parts, mid, sub, size = 170 }: { parts: { v: number; c: string }[]; mid: ReactNode; sub: string; size?: number }) {
  const R = 70, C = 2 * Math.PI * R, tot = parts.reduce((a, p) => a + p.v, 0) || 1;
  let off = 0;
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg viewBox="0 0 180 180">
        <circle cx="90" cy="90" r={R} fill="none" stroke="#fff" strokeWidth="26" />
        <circle cx="90" cy="90" r={R + 13} fill="none" stroke="#11271c" strokeWidth="2.5" />
        <circle cx="90" cy="90" r={R - 13} fill="none" stroke="#11271c" strokeWidth="2.5" />
        {parts.map((p, i) => { const len = (p.v / tot) * C; const el = <circle key={i} cx="90" cy="90" r={R} fill="none" stroke={p.c} strokeWidth="26" strokeDasharray={`${Math.max(0, len - 2)} ${C}`} strokeDashoffset={-off} />; off += len; return el; })}
      </svg>
      <div className="mid"><div><b>{mid}</b><span>{sub}</span></div></div>
    </div>
  );
}

export function Meter({ pct, color, h = 16 }: { pct: number; color: string; h?: number }) {
  return <div className="bar" style={{ height: h }}><motion.i initial={{ width: 0 }} animate={{ width: Math.min(100, Math.max(0, pct)) + "%" }} transition={{ type: "spring", stiffness: 90, damping: 18 }} style={{ background: color }} /></div>;
}

/** Colour scale with a marker that springs to its value. */
export function ScaleBar({ segs, value, lo, hi }: { segs: [number, number, string][]; value: number; lo: number; hi: number }) {
  const pos = Math.min(100, Math.max(0, ((value - lo) / (hi - lo)) * 100));
  return (
    <div style={{ position: "relative", margin: "30px 0 6px" }}>
      <div style={{ position: "relative", height: 18, border: "var(--bd)", borderRadius: 99, overflow: "hidden", display: "flex" }}>
        {segs.map(([a, b, c], i) => <i key={i} style={{ width: ((b - a) / (hi - lo)) * 100 + "%", background: c, display: "block" }} />)}
      </div>
      <motion.div style={{ position: "absolute", top: -26, transform: "translateX(-50%)", textAlign: "center", font: "800 12px Inter" }} animate={{ left: pos + "%" }} transition={{ type: "spring", stiffness: 160, damping: 16 }}>
        ▼<div style={{ width: 4, height: 24, background: "var(--ink)", margin: "-4px auto 0", borderRadius: 3 }} />
      </motion.div>
    </div>
  );
}

export const Legend = ({ items }: { items: [string, string][] }) => <div className="leg">{items.map(([c, t]) => <span key={t}><i style={{ background: c }} />{t}</span>)}</div>;

/* ---------- Option cards (nicer than a dropdown) ---------- */
export interface CardOpt<T extends string | number> { value: T; icon: string; title: string; desc?: string }
export function ChoiceCards<T extends string | number>({ value, onChange, options, cols = 2 }: { value: T; onChange: (v: T) => void; options: CardOpt<T>[]; cols?: 1 | 2 | 3 }) {
  return (
    <div className={"opts c" + cols} role="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <motion.button key={String(o.value)} type="button" role="radio" aria-checked={on} className={"opt" + (on ? " on" : "")} onClick={() => onChange(o.value)} whileTap={{ scale: 0.96 }} animate={{ y: on ? -2 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 28 }}>
            <span className="oi">{o.icon}</span>
            <span className="ot"><b>{o.title}</b>{o.desc && <small>{o.desc}</small>}</span>
            {on && <motion.span className="ock" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}>✓</motion.span>}
          </motion.button>
        );
      })}
    </div>
  );
}

/** 0..n scale row for questionnaires. */
export function ScaleRow({ value, onChange, labels }: { value: number | null; onChange: (v: number) => void; labels: string[] }) {
  return (
    <div>
      <div className="scalerow">{labels.map((_, i) => <motion.button key={i} type="button" className={"sc" + (value === i ? " on" : "")} onClick={() => onChange(i)} whileTap={{ scale: 0.9 }} aria-label={labels[i]}>{i}</motion.button>)}</div>
      <div className="scaletxt"><span>{labels[0]}</span><span>{value != null ? labels[value] : ""}</span><span>{labels[labels.length - 1]}</span></div>
    </div>
  );
}
