"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Shuffle } from "lucide-react";
import { Btn, Card, Dial, Evidence, Note, PageHead, Seg, AnimatedNumber } from "../components/ui";
import { ShareBar, type ShareData } from "../components/share";
import { GROUP_COLOR, PROTEIN_FOODS, REFERENCES, type Diet } from "../data/content";
import { halfServings, proteinCombos, proteinPerDay, type ProteinLevel } from "../lib/calc";
import { useStore } from "../store/useStore";

export default function Protein() {
  const { profile } = useStore();
  const [target, setTarget] = useState(30);
  const [diet, setDiet] = useState<Diet>("all");
  const [seed, setSeed] = useState(0);
  const pool = useMemo(() => PROTEIN_FOODS.filter((f) => diet === "all" || (diet === "egg" ? f.diet !== "m" : f.diet === "v")), [diet]);
  const combos = useMemo(() => proteinCombos(pool, target), [pool, target, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const singles = useMemo(() => pool.map((f) => ({ f, n: halfServings(target, f.protein) })).sort((a, b) => a.f.kcal * a.n / (a.f.protein * a.n) - b.f.kcal * b.n / (b.f.protein * b.n)), [pool, target]);
  const lv: [ProteinLevel, string][] = [[0.8, "Minimum"], [1.2, "Active"], [1.6, "Gym / build muscle"]];
  const best = combos[0];
  const share: ShareData = {
    kicker: "My protein plan", big: String(target), unit: "g protein", pill: best ? best.picks.map((x) => x.food.name).join(" + ").slice(0, 30) : "Desi protein", pillColor: "#C8F169",
    line: best ? `${best.protein.toFixed(0)} g from ${best.picks.map((x) => `${x.mult === 1 ? "" : x.mult + "× "}${x.food.name.toLowerCase()}`).join(", ")}.` : "Plan your protein with everyday desi foods.",
    stats: [["Daily need", `${proteinPerDay(profile.weightKg, 1.2)} g`], ["Per meal", `${target} g`]], text: `I planned ${target} g of protein with desi foods on SehatPlate:`, file: "sehatplate-protein.png",
  };
  return (
    <>
      <PageHead eyebrow="Protein planner" title="Need" em={`${target} g`} after=" of protein?" sub="Pick a target and get real desi food ideas, from boiled eggs to daal and tikka." />
      <div className="grid g2">
        <Card>
          <Dial label="Target for this meal" unit="g" min={5} max={80} value={target} onChange={(v) => setTarget(Math.round(v))} />
          <div className="field"><label className="f">I eat</label>
            <Seg full value={diet} onChange={setDiet} options={[{ value: "all", label: "Everything" }, { value: "egg", label: "Eggs + veg" }, { value: "veg", label: "Veg only" }]} /></div>
          <div className="chips" style={{ marginBottom: 6 }}>{[20, 30, 40, 50].map((g) => <button key={g} className={"chip" + (g === target ? " on" : "")} onClick={() => setTarget(g)}>{g} g</button>)}</div>
          <Note tone="g" style={{ marginTop: 12 }}>Studies suggest about 20-40 g of protein per meal works well for muscles. More than that is fine too, it just isn't "wasted".</Note>
          <ShareBar data={share} />
        </Card>
        <Card i={1}>
          <h3>Your daily need <span className="muted small">at {profile.weightKg} kg</span></h3>
          <div className="kpis">{lv.map(([k, n]) => <div className="kpi" key={k}><b><AnimatedNumber value={proteinPerDay(profile.weightKg, k)} /> g</b><span>{n}<br />{k} g/kg</span></div>)}</div>
          <p className="small muted" style={{ marginTop: 10 }}>Change your weight on the BMI page and this updates.</p>
        </Card>
      </div>

      <div className="row" style={{ margin: "22px 0 10px" }}><h2 style={{ fontSize: 26 }}>Meal ideas for {target} g</h2><Btn variant="li" size="sm" style={{ flex: "none" }} onClick={() => setSeed((s) => s + 1)}><Shuffle size={16} /> Shuffle</Btn></div>
      <AnimatePresence mode="popLayout">
        {combos.length === 0 && <p className="muted">No combo found for this target with that diet. Try another target.</p>}
        {combos.map((c, i) => (
          <motion.div key={seed + "-" + i + c.picks.map((p) => p.food.id).join()} layout className="combo" initial={{ opacity: 0, scale: 0.94, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ delay: i * 0.07 }}>
            <div className="tot"><span>≈ {c.protein.toFixed(0)} g protein</span><span>{Math.round(c.kcal)} kcal</span></div>
            {c.picks.map((p) => <div className="it" key={p.food.id}><span>{p.food.emoji}</span><span>{p.mult === 1 ? "" : p.mult + "× "}{p.food.name} <span className="hint">({p.food.serving})</span></span><b>{(p.food.protein * p.mult).toFixed(0)} g</b></div>)}
          </motion.div>
        ))}
      </AnimatePresence>

      <h2 style={{ fontSize: 26, margin: "22px 0 10px" }}>Or just one food</h2>
      {singles.slice(0, 12).map(({ f, n }, i) => (
        <div className="pfood" key={f.id} style={{ ["--c" as string]: GROUP_COLOR[f.group], ["--i" as string]: i }}>
          <div className="em">{f.emoji}</div>
          <div className="n"><b>{f.name}</b><span>{f.serving} gives {f.protein} g · {f.kcal} kcal</span>
            <div className="lean"><i style={{ width: Math.min(100, (f.protein * 4 / f.kcal) * 100 * 1.4) + "%" }} /></div></div>
          <div className="q">{n}×<small>{(f.protein * n).toFixed(0)} g</small></div>
        </div>
      ))}
      <Evidence>Green bar shows how "lean" the protein is (share of calories from protein). Values are typical estimates. See {REFERENCES[1].label}.</Evidence>
    </>
  );
}
