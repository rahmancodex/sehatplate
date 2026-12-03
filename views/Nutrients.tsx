"use client";
import { useMemo, useState } from "react";
import { Card, Note, PageHead, Evidence } from "../components/ui";

const N: { id: string; em: string; name: string; why: string; need: string; src: string; note: string; tag: "vit" | "min" | "mac" }[] = [
  { id: "d", em: "☀️", name: "Vitamin D", why: "Strong bones, immunity, mood", need: "600 IU (15 µg)", src: "Morning sun, eggs, fortified milk, oily fish (rohu, salmon)", note: "Low levels are very common in Pakistan. Test before taking supplements.", tag: "vit" },
  { id: "b12", em: "🥛", name: "Vitamin B12", why: "Nerves and red blood cells", need: "2.4 µg", src: "Milk, dahi, eggs, chicken, fish, liver", note: "Vegetarians often run low.", tag: "vit" },
  { id: "c", em: "🍊", name: "Vitamin C", why: "Immunity, skin, iron absorption", need: "75-90 mg", src: "Malta, kinnow, amla, guava, lemon, capsicum", note: "Squeeze lemon on daal and salad to absorb more iron.", tag: "vit" },
  { id: "a", em: "🥕", name: "Vitamin A", why: "Eyes, skin, immunity", need: "700-900 µg", src: "Carrot, sweet potato, palak, mango, liver", note: "Too much from pills can be harmful.", tag: "vit" },
  { id: "fe", em: "🩸", name: "Iron", why: "Carries oxygen, fights tiredness", need: "8-18 mg", src: "Red meat, kaleji, daal, chana, palak, dates", note: "Keep chai away from meals; it blocks iron.", tag: "min" },
  { id: "ca", em: "🦴", name: "Calcium", why: "Bones and teeth", need: "1000 mg", src: "Milk, dahi, paneer, sardines, almonds, saag", note: "Pair with vitamin D.", tag: "min" },
  { id: "zn", em: "🛡️", name: "Zinc", why: "Immunity and healing", need: "8-11 mg", src: "Chicken, beef, chana, pumpkin seeds, dahi", note: "", tag: "min" },
  { id: "k", em: "🍌", name: "Potassium", why: "Blood pressure and muscles", need: "2600-3400 mg", src: "Banana, potato, daal, coconut water, tomatoes", note: "Helps balance salt.", tag: "min" },
  { id: "mg", em: "🌰", name: "Magnesium", why: "Muscles, sleep, energy", need: "310-420 mg", src: "Almonds, peanuts, oats, spinach, whole wheat roti", note: "", tag: "min" },
  { id: "fib", em: "🌾", name: "Fibre", why: "Digestion, fullness, blood sugar", need: "25-30 g", src: "Daal, chana, oats, brown roti, vegetables, fruit", note: "Increase slowly and drink water.", tag: "mac" },
  { id: "o3", em: "🐟", name: "Omega-3", why: "Heart and brain", need: "250-500 mg", src: "Fish, walnuts, flax and chia seeds", note: "", tag: "mac" },
  { id: "iod", em: "🧂", name: "Iodine", why: "Thyroid", need: "150 µg", src: "Iodised salt, fish, milk", note: "Use iodised salt, but keep total salt under 5 g.", tag: "min" },
];
const TAGS = [["all", "All"], ["vit", "Vitamins"], ["min", "Minerals"], ["mac", "Fibre & fats"]] as const;

export default function Nutrients() {
  const [q, setQ] = useState(""), [tag, setTag] = useState<string>("all");
  const list = useMemo(() => N.filter((n) => (tag === "all" || n.tag === tag) && (n.name + n.src + n.why).toLowerCase().includes(q.toLowerCase())), [q, tag]);
  return (
    <>
      <PageHead eyebrow="Nutrient guide" title="Vitamins &" em="minerals" sub="What each one does, how much adults need, and which desi foods give it to you." />
      <div className="fpick"><input className="in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a nutrient or food, e.g. iron or daal" aria-label="Search" /></div>
      <div className="chips" style={{ margin: "10px 0 16px" }}>{TAGS.map(([v, l]) => <button key={v} className={"chip" + (tag === v ? " on" : "")} onClick={() => setTag(v)}>{l}</button>)}</div>
      <div className="grid g2">
        {list.map((n, i) => (
          <Card key={n.id} i={i % 4}>
            <h3 style={{ margin: 0 }}>{n.em} {n.name}</h3>
            <p className="muted" style={{ margin: "4px 0 10px" }}>{n.why}</p>
            <div className="rr2"><span>Adults need</span><b>{n.need}</b></div>
            <div className="rr2"><span>Desi sources</span><b>{n.src}</b></div>
            {n.note && <p className="xs" style={{ margin: "8px 0 0" }}>💡 {n.note}</p>}
          </Card>
        ))}
      </div>
      {!list.length && <Note>No match. Try another word.</Note>}
      <Note style={{ marginTop: 16 }}>Amounts are typical adult values and vary with age, sex and health. This is general guidance, not medical advice; get a blood test before taking supplements.</Note>
      <Evidence>Based on WHO and NIH Office of Dietary Supplements reference intakes.</Evidence>
    </>
  );
}
