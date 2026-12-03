"use client";
import { motion } from "framer-motion";
import { Card, Evidence, Meter, Note, PageHead, AnimatedNumber } from "../components/ui";
import { useStorage } from "../lib/useStorage";
import { SALT_LIMIT_G } from "../lib/calc";

const ITEMS = [
  { id: "achar", e: "🫙", n: "Achar (pickle)", s: "1 tbsp", g: 1.0 }, { id: "noodles", e: "🍜", n: "Instant noodles", s: "1 packet", g: 3.3 },
  { id: "chips", e: "🥔", n: "Chips / Kurkure", s: "small pack", g: 0.9 }, { id: "namkeen", e: "🥜", n: "Namkeen mix", s: "1 handful", g: 0.8 },
  { id: "lassi", e: "🥛", n: "Namkeen lassi", s: "1 glass", g: 1.5 }, { id: "samosa", e: "🥟", n: "Samosa", s: "2 pieces", g: 1.1 },
  { id: "biryani", e: "🍛", n: "Biryani", s: "1 plate", g: 3.0 }, { id: "karahi", e: "🍗", n: "Chicken karahi", s: "1 plate", g: 2.5 },
  { id: "daal", e: "🍲", n: "Daal / salan", s: "1 bowl", g: 1.5 }, { id: "bread", e: "🍞", n: "Bread", s: "2 slices", g: 1.0 },
  { id: "pizza", e: "🍕", n: "Pizza", s: "1 slice", g: 1.2 }, { id: "chaat", e: "🥗", n: "Papri chaat", s: "1 plate", g: 2.0 },
  { id: "ketchup", e: "🍅", n: "Ketchup / sauce", s: "1 tbsp", g: 0.4 }, { id: "salt", e: "🧂", n: "Salt on food or salad", s: "1 pinch", g: 0.4 },
];

export default function Salt() {
  const [q, setQ] = useStorage<Record<string, number>>("sehatplate.salt", {});
  const total = ITEMS.reduce((a, it) => a + it.g * (q[it.id] ?? 0), 0), pct = (total / SALT_LIMIT_G) * 100;
  const c = pct <= 70 ? "#7BE495" : pct <= 100 ? "#FFC83D" : "#FF7A7A";
  const set = (id: string, n: number) => setQ({ ...q, [id]: Math.max(0, Math.min(9, n)) });
  return (
    <>
      <PageHead eyebrow="Salt check" title="How much" em="salt" after=" today?" sub="WHO advises under 5 g of salt a day (about 1 teaspoon). Tap + for what you ate. Salt hides in pickles, namkeen and noodles." />
      <Card style={{ textAlign: "center" }}>
        <div className="resbig"><AnimatedNumber value={total} decimals={1} /><small>g of 5 g limit · {Math.round(total * 400)} mg sodium</small></div>
        <div style={{ margin: "12px 0" }}><Meter pct={pct} color={c} /></div>
        <motion.p key={pct > 100 ? 2 : pct > 70 ? 1 : 0} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ fontWeight: 700 }}>{pct > 100 ? "Over the daily limit. Go lighter on salty snacks and pickles." : pct > 70 ? "Getting close to the limit." : "Nicely within the limit."}</motion.p>
      </Card>
      <div className="grid g2" style={{ marginTop: 18 }}>
        {ITEMS.map((it, i) => (
          <motion.div key={it.id} className="pfood" style={{ margin: 0, ["--c" as string]: (q[it.id] ?? 0) ? "#FFE08A" : "#fff" }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.025 }}>
            <div className="em">{it.e}</div><div className="n"><b>{it.n}</b><span>{it.s} · ~{it.g} g salt</span></div>
            <div className="row" style={{ flex: "none", gap: 6 }}><button className="iconbtn" aria-label={`Less ${it.n}`} onClick={() => set(it.id, (q[it.id] ?? 0) - 1)}>−</button><b style={{ minWidth: 16, textAlign: "center" }}>{q[it.id] ?? 0}</b><button className="iconbtn" aria-label={`More ${it.n}`} onClick={() => set(it.id, (q[it.id] ?? 0) + 1)}>+</button></div>
          </motion.div>
        ))}
      </div>
      <div className="acts"><button className="btn ghost sm" onClick={() => setQ({})}>Reset</button></div>
      <Note style={{ marginTop: 14 }}>Salt amounts are rough averages. Home cooking varies a lot.</Note>
      <Evidence>WHO guideline: under 5 g salt (2 g sodium) a day for adults. Sodium (g) × 2.5 = salt (g).</Evidence>
    </>
  );
}
