"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { PageHead, Seg } from "../components/ui";

type Cat = "all" | "body" | "food" | "move" | "mind";
const T: { to: string; em: string; t: string; d: string; c: string; cat: Exclude<Cat, "all">; feat?: boolean }[] = [
  { to: "/consult", em: "🩺", t: "Consultation", d: "Request guidance from Izma Zahir", c: "#FFD3A8", cat: "body", feat: true },
  { to: "/report", em: "📄", t: "Health report", d: "Wellness score, radar and a PDF to download", c: "#C8F169", cat: "body", feat: true },
  { to: "/body", em: "📏", t: "Body check", d: "Waist, body fat, hip ratio", c: "#F8C9A0", cat: "body" },
  { to: "/composition", em: "🧬", t: "Body composition", d: "Lean mass, fat mass, roundness", c: "#F8C9A0", cat: "body" },
  { to: "/goal", em: "🎯", t: "Goal planner", d: "Your target date, week by week", c: "#C8F169", cat: "body" },
  { to: "/ideal", em: "⚖️", t: "Ideal weight", d: "Four formulas, one target zone", c: "#B8F08A", cat: "body" },
  { to: "/diabetes", em: "🩸", t: "Diabetes risk", d: "South Asian risk score", c: "#FFB4C8", cat: "body" },
  { to: "/bp", em: "🩺", t: "Blood pressure", d: "Check your reading", c: "#FFB4A0", cat: "body" },
  { to: "/heart", em: "❤️", t: "Heart zones", d: "Pulse tap and training zones", c: "#FFB4C8", cat: "body" },
  { to: "/mealplan", em: "🥘", t: "Meal planner", d: "A full desi day for your calories", c: "#FFD3A8", cat: "food" },
  { to: "/diary", em: "📓", t: "Food diary", d: "Log meals, macros, share your day", c: "#FFF1B8", cat: "food" },
  { to: "/water", em: "💧", t: "Water & Roza", d: "Fill the bottle, reminder card", c: "#BDEBF2", cat: "food" },
  { to: "/plate", em: "🍽️", t: "Plate & sugar", d: "Build a plate, count spoons", c: "#FFE08A", cat: "food" },
  { to: "/fasting", em: "🌙", t: "Roza timer", d: "Sehri, iftar and 16:8 countdown", c: "#D9CCFB", cat: "food" },
  { to: "/nutrients", em: "🥦", t: "Vitamins & minerals", d: "What each does and desi food sources", c: "#B8F08A", cat: "food" },
  { to: "/salt", em: "🧂", t: "Salt check", d: "Count the hidden salt in your day", c: "#FFE08A", cat: "food" },
  { to: "/fitness", em: "🏋️", t: "Gym & running", d: "1-rep max, pace and race times", c: "#FFD3A8", cat: "move" },
  { to: "/steps", em: "👟", t: "Steps to km", d: "Goal, distance and PDF report", c: "#BDEBF2", cat: "move" },
  { to: "/burn", em: "🔥", t: "Calorie burn", d: "How long to burn off your biryani?", c: "#FFD3A8", cat: "move" },
  { to: "/habits", em: "✅", t: "Habit streak", d: "Daily checklist and streaks", c: "#C8F169", cat: "move" },
  { to: "/mind", em: "🧠", t: "Calm & check-in", d: "Breathing circle and WHO-5", c: "#D9CCFB", cat: "mind" },
  { to: "/sleep", em: "😴", t: "Sleep calculator", d: "Wake up fresh at cycle ends", c: "#D9CCFB", cat: "mind" },
  { to: "/myths", em: "🤔", t: "Myth or fact", d: "Quick game, 12 cards", c: "#B8F08A", cat: "mind" },
];
const TIPS = ["Drink a glass of water first thing in the morning.", "Walk for 10 minutes after each meal. It helps your blood sugar.", "Half your plate sabzi or salad, a quarter protein, a quarter roti.", "Two boiled eggs make a quick 12 g protein breakfast.", "Sleep 7 to 8 hours. Short sleep makes you hungrier.", "Swap one sugary drink a day for water or plain lassi.", "Stand up and stretch for 2 minutes every hour of study.", "Keep your waist under half your height.", "Look 20 feet away for 20 seconds every 20 minutes."];

export default function Tools() {
  const [cat, setCat] = useState<Cat>("all");
  const list = useMemo(() => T.filter((t) => cat === "all" || t.cat === cat), [cat]);
  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length];
  return (
    <>
      <PageHead eyebrow="All tools" title="Your health" em="toolkit" sub="23 free tools. Your data stays on your phone. Results are estimates, not medical advice." />
      <motion.div className="tipcard" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><span>💡</span><div><b>Tip of the day</b><p>{tip}</p></div></motion.div>
      <div className="selchip" style={{ margin: "14px 0 4px" }}>
        <Seg value={cat} onChange={setCat} options={[{ value: "all", label: "All" }, { value: "body", label: "Body" }, { value: "food", label: "Food" }, { value: "move", label: "Move" }, { value: "mind", label: "Mind" }]} />
      </div>
      <motion.div className="hub" layout>
        <AnimatePresence mode="popLayout">
          {list.map((t, i) => (
            <motion.div key={t.to} layout style={t.feat && cat === "all" ? { gridColumn: "1/-1" } : undefined} initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: i * 0.03, type: "spring", stiffness: 260, damping: 24 }}>
              <Link href={t.to} className="tool" style={{ ["--c" as string]: t.c, minHeight: t.feat && cat === "all" ? 0 : undefined }}><span className="em">{t.em}</span><b>{t.t}</b><span className="d">{t.d}</span><span className="arr">→</span></Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
