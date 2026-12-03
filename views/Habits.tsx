"use client";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Card, Evidence, Note, PageHead, party, toast } from "../components/ui";
import { ShareBar, type ShareData } from "../components/share";
import { useStorage } from "../lib/useStorage";
import { addDays, prettyDate, todayIso } from "../store/useStore";

const HABITS = [
  { id: "water", e: "💧", t: "Drank 8 glasses of water" }, { id: "walk", e: "🚶", t: "Walked 30 minutes" },
  { id: "protein", e: "🥚", t: "Protein at every meal" }, { id: "sugar", e: "🥤", t: "No sugary drinks" },
  { id: "sleep", e: "😴", t: "Slept 7+ hours" }, { id: "veg", e: "🥗", t: "Fruit or sabzi, 5 portions" },
  { id: "screen", e: "👀", t: "Screen breaks (20-20-20)" }, { id: "prayer", e: "🧘", t: "5 quiet minutes for myself" },
];
type Log = Record<string, string[]>;

export default function Habits() {
  const [state, setState] = useStorage<{ log: Log }>("sehatplate.habits", { log: {} });
  const today = todayIso(), done = state.log[today] ?? [];
  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setState({ log: { ...state.log, [today]: next } });
    if (next.length === HABITS.length) { party(120); toast("All habits done! 🎉"); }
  };
  const pct = done.length / HABITS.length, R = 52, C = 2 * Math.PI * R;
  const streak = (() => { let n = 0, d = today; if (!(state.log[d]?.length)) d = addDays(d, -1); while ((state.log[d]?.length ?? 0) >= 4) { n++; d = addDays(d, -1); } return n; })();
  const week = Array.from({ length: 7 }, (_, i) => { const d = addDays(today, i - 6); return { d, n: state.log[d]?.length ?? 0 }; });
  const share: ShareData = { kicker: "My healthy habits", big: `${done.length}/${HABITS.length}`, pill: streak ? `${streak}-day streak` : "Day started", pillColor: "#C8F169", line: done.length ? "Done today: " + HABITS.filter((h) => done.includes(h.id)).map((h) => h.e).join(" ") : "Small daily habits add up.", stats: [["Today", `${Math.round(pct * 100)}%`], ["Streak (4+ habits)", `${streak} days`]], text: `${done.length} of ${HABITS.length} healthy habits done today on SehatPlate!`, file: "sehatplate-habits.png", theme: "green", emoji: "✅" };
  return (
    <>
      <PageHead eyebrow="Habits" title="Daily" em="checklist" sub="Tick what you did today. A streak counts days with 4 or more habits." />
      <div className="grid g2">
        <Card style={{ textAlign: "center" }}>
          <div className="donut" style={{ width: 150, height: 150 }}>
            <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r={R} fill="none" stroke="#fff" strokeWidth="14" /><circle cx="60" cy="60" r={R + 7} fill="none" stroke="#11271c" strokeWidth="2.5" /><circle cx="60" cy="60" r={R - 7} fill="none" stroke="#11271c" strokeWidth="2.5" />
              <motion.circle cx="60" cy="60" r={R} fill="none" stroke="#7BE495" strokeWidth="14" strokeLinecap="round" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - pct) }} initial={{ strokeDashoffset: C }} transition={{ type: "spring", stiffness: 70, damping: 16 }} /></svg>
            <div className="mid"><div><b>{done.length}/{HABITS.length}</b><span>today</span></div></div>
          </div>
          <p style={{ margin: "10px 0", fontWeight: 700 }}>{streak ? `🔥 ${streak}-day streak` : "Start your streak today"}</p>
          <div className="week" style={{ height: 70, justifyContent: "center" }}>{week.map((w) => <div className="col" key={w.d} style={{ cursor: "default" }}><i style={{ height: 6 + (w.n / HABITS.length) * 40, background: w.n >= 4 ? "var(--lime)" : "var(--coral)" }} /><span>{prettyDate(w.d, { weekday: "narrow" })}</span></div>)}</div>
          <ShareBar data={share} />
        </Card>
        <div>
          {HABITS.map((h, i) => { const on = done.includes(h.id); return (
            <motion.button key={h.id} type="button" onClick={() => toggle(h.id)} className="pfood" style={{ width: "100%", textAlign: "left", background: on ? "var(--lime)" : "#fff", cursor: "pointer", ["--c" as string]: on ? "#fff" : "#FFE08A" }} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} whileTap={{ scale: 0.97 }}>
              <div className="em">{h.e}</div><div className="n"><b>{h.t}</b></div>
              <motion.div animate={{ scale: on ? 1 : 0.7, opacity: on ? 1 : 0.35 }} style={{ width: 30, height: 30, borderRadius: 10, border: "2.5px solid #11271c", background: on ? "#11271c" : "#fff", display: "grid", placeItems: "center", color: "#C8F169" }}>{on && <Check size={18} />}</motion.div>
            </motion.button>); })}
        </div>
      </div>
      <Note style={{ marginTop: 18 }}>Habits are saved on this phone only. Pick two to focus on this week rather than trying all eight.</Note>
      <Evidence>Habit list reflects WHO healthy-living advice: activity, sleep, sugar, fruit and vegetables, and screen breaks (20-20-20 rule for eye strain).</Evidence>
    </>
  );
}
