"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Shuffle } from "lucide-react";
import { Btn, Card, Evidence, Kpi, Note, PageHead, toast, party } from "../components/ui";
import { FOODS } from "../data/foods";
import { calorieTarget } from "../lib/calc";
import type { Food, MealKey } from "../lib/schema";
import { MEAL_KEYS, todayIso, useStore } from "../store/useStore";

const F = new Map(FOODS.map((f) => [f.id, f]));
const SLOTS: Record<MealKey, { share: number; main: string[]; side: string[]; e: string; t: string }> = {
  breakfast: { share: 0.25, e: "🍳", t: "Breakfast", main: ["omelette", "boiled-egg", "aloo-paratha", "plain-paratha", "oats-with-milk-and-banana", "cornflakes-with-milk", "egg-paratha-roll"], side: ["banana", "apple", "plain-yogurt-dahi", "chai-no-sugar", "milk-full-cream", "green-tea-no-sugar"] },
  lunch: { share: 0.35, e: "🍛", t: "Lunch", main: ["chicken-karahi", "chicken-biryani", "daal-chawal", "chicken-pulao", "aloo-gosht", "chana-cholay", "chicken-salan", "chicken-qorma", "beef-qeema", "chicken-jalfrezi"], side: ["chapati-wheat-roti", "kachumber-salad", "raita-yogurt-mint", "mixed-sabzi"] },
  dinner: { share: 0.3, e: "🌙", t: "Dinner", main: ["daal-yellow", "chicken-tikka", "seekh-kebab", "bhindi-masala", "palak-saag", "chicken-white-karahi-small", "chicken-salad-bowl", "shami-kebab"], side: ["chapati-wheat-roti", "kachumber-salad", "raita-yogurt-mint"] },
  snacks: { share: 0.1, e: "🍿", t: "Snacks", main: ["roasted-chana", "peanuts-roasted", "mixed-nuts", "fruit-chaat", "apple", "banana", "plain-yogurt-dahi", "dates-khajoor", "almonds"], side: ["green-tea-no-sugar", "chai-no-sugar"] },
};
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
type Plan = Record<MealKey, { food: Food; qty: number }[]>;

function build(target: number): Plan {
  const plan = {} as Plan;
  for (const k of MEAL_KEYS) {
    const s = SLOTS[k], budget = target * s.share;
    const side = F.get(pick(s.side))!, main = F.get(pick(s.main))!;
    const sideQty = side.kcal > 200 ? 0.5 : 1;
    const qty = Math.min(3, Math.max(0.5, Math.round(((budget - side.kcal * sideQty) / main.kcal) * 2) / 2));
    plan[k] = [{ food: main, qty }, { food: side, qty: sideQty }];
  }
  return plan;
}

export default function MealPlan() {
  const { profile: p, addItem } = useStore();
  const age = p.age ?? 20;
  const r = calorieTarget(p.sex, p.weightKg, p.heightCm, age, p.activity, p.goalKgPerWeek);
  const [seed, setSeed] = useState(0);
  const plan = useMemo(() => build(r.target), [r.target, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const tot = MEAL_KEYS.flatMap((k) => plan[k]).reduce((a, x) => ({ kcal: a.kcal + x.food.kcal * x.qty, protein: a.protein + x.food.protein * x.qty }), { kcal: 0, protein: 0 });
  return (
    <>
      <PageHead eyebrow="Meal planner" title="A day of" em="desi food" sub={`Built around your calorie target of ${r.target} kcal. Shuffle until you like it, then add it to your diary.`} />
      <div className="kpis" style={{ marginBottom: 14 }}><Kpi value={Math.round(tot.kcal)} label="kcal planned" /><Kpi value={r.target} label="your target" /><Kpi value={Math.round(tot.protein)} label="g protein" /></div>
      <div className="acts" style={{ marginBottom: 16 }}>
        <Btn variant="li" size="sm" onClick={() => setSeed((s) => s + 1)}><Shuffle size={16} /> Shuffle day</Btn>
        <Btn size="sm" onClick={() => { MEAL_KEYS.forEach((k) => plan[k].forEach((x) => addItem(todayIso(), k, x.food, x.qty))); toast("Added to today's diary"); party(60); }}>Add to today's diary</Btn>
      </div>
      <div className="grid">
        {MEAL_KEYS.map((k, i) => (
          <motion.div key={seed + k} className="card meal" style={{ ["--c" as string]: ["#FFE08A", "#C8F169", "#BDEBF2", "#F8C9A0"][i] }} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <div className="mh"><div className="ic">{SLOTS[k].e}</div><h3>{SLOTS[k].t}</h3><span className="k">{Math.round(plan[k].reduce((a, x) => a + x.food.kcal * x.qty, 0))} kcal</span></div>
            <ul className="items">{plan[k].map((x) => <li key={x.food.id}><div className="n"><b>{x.qty !== 1 ? `${x.qty}× ` : ""}{x.food.name}</b><span>{x.food.serving} · P {(x.food.protein * x.qty).toFixed(0)} g</span></div><span className="kc">{Math.round(x.food.kcal * x.qty)}</span></li>)}</ul>
          </motion.div>
        ))}
      </div>
      <Note style={{ marginTop: 18 }}>Ideas only, not a medical diet. Swap anything you can't eat, and see a dietitian if you have a health condition.</Note>
      <Evidence>Targets use Mifflin-St Jeor. Food values are typical Pakistani serving estimates.</Evidence>
    </>
  );
}
