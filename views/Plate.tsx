"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Card, Evidence, Meter, Note, PageHead } from "../components/ui";
import { DRINKS, PLATE } from "../data/content";
import { gramsToTsp } from "../lib/calc";

const P = (a: number, b: number, r = 130) => {
  const f = (d: number) => [150 + r * Math.cos((d * Math.PI) / 180), 150 + r * Math.sin((d * Math.PI) / 180)];
  const [x0, y0] = f(a), [x1, y1] = f(b);
  return `M150 150L${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`;
};

export default function Plate() {
  const [k, setK] = useState<(typeof PLATE)[number]["key"]>("veg");
  const [drink, setDrink] = useState(0);
  const d = DRINKS[drink], tsp = Math.round(gramsToTsp(d.sugarG)), cur = PLATE.find((x) => x.key === k)!;
  return (
    <>
      <PageHead eyebrow="Plate & sugar" title="Build a" em="healthy plate" sub="Tap a slice. Then see how many spoons of sugar hide in your drink." />
      <div className="grid g2">
        <Card style={{ textAlign: "center" }}>
          <svg className="plate" viewBox="0 0 300 300">
            <circle cx="150" cy="150" r="144" fill="#fff" stroke="#11271c" strokeWidth="4" />
            {PLATE.map((s) => <motion.path key={s.key} d={P(s.from, s.to)} fill={s.color} className={k === s.key ? "on" : ""} onClick={() => setK(s.key)} initial={{ scale: 0 }} animate={{ scale: k === s.key ? 1.07 : 1 }} style={{ transformOrigin: "150px 150px" }} transition={{ type: "spring", stiffness: 260, damping: 16 }} />)}
            {PLATE.map((s) => { const m = ((s.from + s.to) / 2) * Math.PI / 180; return <text key={s.key} x={150 + 80 * Math.cos(m)} y={150 + 80 * Math.sin(m) + 12} textAnchor="middle" fontSize="34" style={{ pointerEvents: "none" }}>{s.emoji}</text>; })}
          </svg>
          <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: 10 }}><h3>{cur.title} <span className="muted small">· {cur.share}</span></h3><p className="small muted">{cur.text}</p></motion.div>
        </Card>
        <Card i={1}>
          <h3>Sugar spoon counter</h3>
          <div className="selchip">{DRINKS.map((x, i) => <button key={x.name} className={"chip" + (i === drink ? " on" : "")} onClick={() => setDrink(i)}>{x.emoji} {x.name}</button>)}</div>
          <p className="small muted">{d.serving}: <b>{d.sugarG} g</b> sugar</p>
          <div className="sugar" key={drink}>{Array.from({ length: tsp }, (_, i) => <span key={i} className="spoon" style={{ ["--i" as string]: i }}>🥄</span>)}</div>
          <div className="resbig">{tsp}<small>teaspoons</small></div>
          <div style={{ margin: "12px 0 6px" }} className="small"><b>{Math.round((d.sugarG / 25) * 100)}%</b> of the 25 g daily limit WHO recommends for ideal health</div>
          <Meter pct={(d.sugarG / 25) * 100} color={d.sugarG > 25 ? "#FF7A7A" : "#7BE495"} />
          {d.sugarG > 25 && <Note style={{ marginTop: 12 }}>One serving is over the daily ideal. Try water, plain lassi or nimbu pani with less sugar.</Note>}
        </Card>
      </div>
      <Evidence>WHO free-sugar guideline: under 10% of energy, ideally under 5% (about 25 g). 1 teaspoon ≈ 4 g. Drink values are label estimates.</Evidence>
    </>
  );
}
