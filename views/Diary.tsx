"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";
import { ChevronLeft, ChevronRight, Copy, Download, FileDown, Plus, Trash2, X } from "lucide-react";
import { Btn, Card, Evidence, Meter, PageHead, Seg, party, toast, AnimatedNumber } from "../components/ui";
import { FOODS } from "../data/foods";
import type { Food, MealKey } from "../lib/schema";
import { csvForDays } from "../lib/csv";
import { MEAL_KEYS, addDays, dayTotals, prettyDate, todayIso, useStore } from "../store/useStore";
import Link from "next/link";
import { ShareBar, type ShareData } from "../components/share";

const MEALS: Record<MealKey, { t: string; e: string; c: string }> = {
  breakfast: { t: "Breakfast", e: "🍳", c: "#FFE08A" }, lunch: { t: "Lunch", e: "🍛", c: "#C8F169" },
  dinner: { t: "Dinner", e: "🌙", c: "#BDEBF2" }, snacks: { t: "Snacks & drinks", e: "🍿", c: "#F8C9A0" },
};

function AddSheet({ meal, date, onClose }: { meal: MealKey; date: string; onClose: () => void }) {
  const { addItem, addCustom } = useStore();
  const [mode, setMode] = useState<"search" | "custom">("search");
  const [q, setQ] = useState(""), [pick, setPick] = useState<Food | null>(null), [qty, setQty] = useState(1);
  const [c, setC] = useState({ name: "", kcal: "", carbs: "", protein: "", fat: "" });
  const list = useMemo(() => { const s = q.trim().toLowerCase(); return (s ? FOODS.filter((f) => f.name.toLowerCase().includes(s)) : FOODS).slice(0, 80); }, [q]);
  const add = () => { if (!pick) return; addItem(date, meal, pick, qty); toast(`Added ${pick.name}`); onClose(); };
  const addC = () => { const n = (v: string) => Math.max(0, parseFloat(v) || 0); if (!c.name.trim()) return toast("Give it a name"); addCustom(date, meal, { name: c.name.trim(), serving: "1 serving", kcal: n(c.kcal), carbs: n(c.carbs), protein: n(c.protein), fat: n(c.fat) }); toast("Added"); onClose(); };
  return (
    <motion.div className="sheet-bg on" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div className="sheet" role="dialog" aria-modal="true" initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} transition={{ type: "spring", stiffness: 320, damping: 32 }}>
        <div className="sh">
          <div className="tt"><h3>Add to {MEALS[meal].t.toLowerCase()}</h3><button className="iconbtn" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
          <div style={{ marginBottom: 10 }}><Seg full value={mode} onChange={setMode} options={[{ value: "search", label: "Search foods" }, { value: "custom", label: "My own item" }]} /></div>
          {mode === "search" && !pick && <input className="in" type="search" placeholder="Search: biryani, chai, Kurkure, egg…" autoFocus value={q} onChange={(e) => setQ(e.target.value)} />}
        </div>
        <div className="sb">
          {mode === "search" && !pick && <ul className="flist">{list.map((f) => <li key={f.id} onClick={() => { setPick(f); setQty(1); }}><div className="n"><b>{f.name}</b><span>{f.serving} · P {f.protein} · C {f.carbs} · F {f.fat}</span></div><span className="kc">{f.kcal}</span></li>)}{!list.length && <p className="empty">Nothing found. Try “My own item”.</p>}</ul>}
          {mode === "search" && pick && (
            <div className="pick"><b>{pick.name}</b><div className="hint">{pick.serving}</div>
              <div className="q"><button className="iconbtn" aria-label="Less" onClick={() => setQty(Math.max(0.5, qty - 0.5))}>−</button><b>{qty}×</b><button className="iconbtn" aria-label="More" onClick={() => setQty(qty + 0.5)}>+</button></div>
              <div className="pv"><div><b>{Math.round(pick.kcal * qty)}</b>kcal</div><div><b>{(pick.carbs * qty).toFixed(0)}</b>carbs</div><div><b>{(pick.protein * qty).toFixed(0)}</b>protein</div><div><b>{(pick.fat * qty).toFixed(0)}</b>fat</div></div>
              <div className="acts"><Btn variant="ghost" size="sm" onClick={() => setPick(null)}>Back</Btn><Btn size="sm" onClick={add}>Add</Btn></div></div>)}
          {mode === "custom" && (
            <div><div className="field"><label className="f">Name</label><input className="in" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} placeholder="e.g. Mum's aloo paratha" /></div>
              <div className="two">{(["kcal", "carbs", "protein", "fat"] as const).map((k) => <div className="field" key={k}><label className="f">{k === "kcal" ? "Calories" : k + " (g)"}</label><input className="in" inputMode="decimal" value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} /></div>)}</div>
              <Btn wide onClick={addC}>Add item</Btn></div>)}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Diary() {
  const s = useStore();
  const { days, goal, removeItem, toggleSkip, setMealMeta, copyMeal, setWater, clearDay } = s;
  const [date, setDate] = useState(todayIso());
  const [add, setAdd] = useState<MealKey | null>(null);
  const day = days[date], t = dayTotals(day);
  const left = goal.kcal - t.kcal;
  const streak = (() => { let n = 0, d = todayIso(); if (!dayTotals(days[d]).kcal) d = addDays(d, -1); while (dayTotals(days[d]).kcal > 0) { n++; d = addDays(d, -1); } return n; })();
  const week = Array.from({ length: 7 }, (_, i) => { const d = addDays(date, i - 6); return { d, name: prettyDate(d, { weekday: "short" }), kcal: Math.round(dayTotals(days[d]).kcal) }; });
  const pie = [{ n: "Protein", v: t.protein * 4, c: "#FF7A59" }, { n: "Carbs", v: t.carbs * 4, c: "#FFC83D" }, { n: "Fat", v: t.fat * 9, c: "#3CCBDD" }];
  const insight = !t.kcal ? "Add what you ate to see tips." : t.protein < goal.protein * 0.6 ? `You're at ${Math.round(t.protein)} g protein of ${goal.protein} g. Add eggs, daal or dahi.` : left < 0 ? `You're ${Math.abs(Math.round(left))} kcal over your goal. A walk after dinner helps.` : `${Math.round(left)} kcal left today. You're on track 👏`;
  const dayShare: ShareData = { kicker: date === todayIso() ? "My day on a plate" : prettyDate(date), big: String(Math.round(t.kcal)), unit: "kcal", pill: left < 0 ? "Over goal" : "On track", pillColor: left < 0 ? "#FF7A7A" : "#C8F169", line: insight, stats: [["Protein", `${Math.round(t.protein)} g`], ["Carbs", `${Math.round(t.carbs)} g`], ["Fat", `${Math.round(t.fat)} g`], ["Water", `${day?.water ?? 0} glasses`]], text: `My food diary today: ${Math.round(t.kcal)} kcal, ${Math.round(t.protein)} g protein. Log yours on SehatPlate:`, file: "sehatplate-my-day.png", theme: "sun", emoji: "🍽️" };
  const act = (k: MealKey, i: number) => {
    const m = day?.meals[k], sub = m?.items.reduce((a, x) => a + x.kcal, 0) ?? 0, c = MEALS[k];
    return (
      <Card key={k} i={i} className="meal" style={{ ["--c" as string]: c.c }}>
        <div className="mh"><div className="ic">{c.e}</div><h3>{c.t}</h3><span className="k">{Math.round(sub)} kcal</span></div>
        {m?.skipped ? <p className="empty">Skipped this meal.</p> : (
          <ul className="items"><AnimatePresence initial={false}>{m?.items.map((x) => (
            <motion.li key={x.id} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40, height: 0 }}>
              <div className="n"><b>{x.qty !== 1 ? `${x.qty}× ` : ""}{x.name}</b><span>{x.serving} · P {x.protein.toFixed(0)} C {x.carbs.toFixed(0)} F {x.fat.toFixed(0)}</span></div>
              <span className="kc">{Math.round(x.kcal)}</span><button aria-label={`Remove ${x.name}`} onClick={() => removeItem(date, k, x.id)}><Trash2 size={16} /></button>
            </motion.li>))}</AnimatePresence></ul>)}
        {!m?.items.length && !m?.skipped && <p className="empty">Nothing logged yet.</p>}
        <div className="who"><input placeholder="Where? (home, canteen…)" value={m?.where ?? ""} onChange={(e) => setMealMeta(date, k, "where", e.target.value)} /><input placeholder="With whom?" value={m?.with ?? ""} onChange={(e) => setMealMeta(date, k, "with", e.target.value)} /></div>
        <div className="acts"><Btn size="sm" onClick={() => setAdd(k)}><Plus size={16} /> Add food</Btn>
          <Btn size="sm" variant="ghost" onClick={() => { if (!copyMeal(addDays(date, -1), date, k)) toast("Nothing to copy from yesterday"); else toast("Copied from yesterday"); }}><Copy size={14} /> Yesterday</Btn>
          <Btn size="sm" variant="ghost" onClick={() => toggleSkip(date, k)}>{m?.skipped ? "Unskip" : "Skip"}</Btn></div>
      </Card>);
  };
  return (
    <>
      <PageHead eyebrow="Food diary" title="What did you" em="eat?" sub="Log meals, see calories and macros, track your streak. Stored only on your phone." />
      <div className="datebar">
        <button className="iconbtn" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}><ChevronLeft /></button>
        <div className="d">{date === todayIso() ? "Today" : prettyDate(date)}<small>{prettyDate(date, { day: "numeric", month: "long", year: "numeric" })}</small></div>
        <button className="iconbtn" aria-label="Next day" onClick={() => setDate(addDays(date, 1))}><ChevronRight /></button>
      </div>
      <div className="grid g2">
        <Card>
          <div className="row" style={{ marginBottom: 10 }}><h3 style={{ margin: 0 }}><AnimatedNumber value={t.kcal} /> <span className="muted small">/ {goal.kcal} kcal</span></h3>{streak > 0 && <span className="streak" style={{ flex: "none" }}>🔥 {streak} day{streak > 1 ? "s" : ""}</span>}</div>
          <Meter pct={(t.kcal / goal.kcal) * 100} color={left < 0 ? "#FF7A7A" : "#7BE495"} />
          <div className="mbars" style={{ marginTop: 14 }}>{([["Protein", t.protein, goal.protein, "#FF7A59"], ["Carbs", t.carbs, goal.carbs, "#FFC83D"], ["Fat", t.fat, goal.fat, "#3CCBDD"]] as const).map(([n, v, g, c]) => <div className="mb" key={n}><div className="t"><span>{n}</span><span>{Math.round(v)} / {g} g</span></div><Meter h={12} pct={(v / g) * 100} color={c} /></div>)}</div>
          <div className="insight"><span>💡</span><span>{insight}</span></div>
          <p className="hint" style={{ marginTop: 8 }}>Goals come from the <Link href="/calories" style={{ fontWeight: 800 }}>calorie calculator</Link>.</p>
        </Card>
        <Card i={1}>
          <h3>Water</h3>
          <div className="gl">{Array.from({ length: Math.max(goal.water, 6) }, (_, i) => <button key={i} className={i < (day?.water ?? 0) ? "f" : ""} aria-label={`Glass ${i + 1}`} onClick={() => { const n = i + 1 === (day?.water ?? 0) ? i : i + 1; setWater(date, n); if (n === goal.water) party(60); }}>{i < (day?.water ?? 0) ? "💧" : ""}</button>)}</div>
          <div className="rec-chart" style={{ height: 150, marginTop: 14 }}><ResponsiveContainer>
            <BarChart data={week} margin={{ top: 8, right: 4, left: -26, bottom: 0 }}><XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip cursor={false} formatter={(v) => `${v} kcal`} contentStyle={{ border: "2.5px solid #11271c", borderRadius: 12, fontWeight: 700 }} />
              <ReferenceLine y={goal.kcal} stroke="#FF7A59" strokeDasharray="4 4" /><Bar dataKey="kcal" radius={[8, 8, 3, 3]} stroke="#11271c" strokeWidth={2}>{week.map((w) => <Cell key={w.d} fill={w.d === date ? "#C8F169" : "#FF7A59"} />)}</Bar></BarChart></ResponsiveContainer></div>
          <p className="hint" style={{ textAlign: "center" }}>Last 7 days of calories</p>
        </Card>
      </div>
      {t.kcal > 0 && <Card i={2} style={{ marginTop: 18 }}><h3>Where today's calories came from</h3><div className="rec-chart" style={{ height: 170 }}><ResponsiveContainer><PieChart><Pie data={pie} dataKey="v" nameKey="n" innerRadius={42} outerRadius={70} paddingAngle={3} stroke="#11271c" strokeWidth={2.5}>{pie.map((p) => <Cell key={p.n} fill={p.c} />)}</Pie><Tooltip formatter={(v) => `${Math.round(Number(v))} kcal`} contentStyle={{ border: "2.5px solid #11271c", borderRadius: 12, fontWeight: 700 }} /></PieChart></ResponsiveContainer></div></Card>}
      <div className="grid" style={{ marginTop: 18 }}>{MEAL_KEYS.map((k, i) => act(k, i))}</div>
      <div className="acts" style={{ marginTop: 18 }}>
        <ShareBar data={dayShare} shareLabel="Share my day" saveLabel="Save day card" />
        <Link href="/report" className="btn li sm"><FileDown size={16} /> PDF report</Link>
        <Btn size="sm" variant="ghost" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csvForDays(days)], { type: "text/csv" })); a.download = "sehatplate-diary.csv"; a.click(); }}><Download size={16} /> Export CSV</Btn>
        <Btn size="sm" variant="ghost" onClick={() => { if (confirm("Clear all food logged for this day?")) clearDay(date); }}>Clear day</Btn>
      </div>
      <Evidence>Food values are estimates for typical Pakistani servings. Your own custom items are used exactly as you enter them.</Evidence>
      <AnimatePresence>{add && <AddSheet meal={add} date={date} onClose={() => setAdd(null)} />}</AnimatePresence>
    </>
  );
}
