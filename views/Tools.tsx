"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { PageHead } from "../components/ui";

const T = [
  { to: "/report", em: "📄", t: "Health report", d: "Wellness score, radar and a PDF to download", c: "#C8F169", feat: true },
  { to: "/mealplan", em: "🥘", t: "Meal planner", d: "A full desi day built for your calories", c: "#FFD3A8" },
  { to: "/diabetes", em: "🩸", t: "Diabetes risk", d: "South Asian risk score", c: "#FFB4C8" },
  { to: "/ideal", em: "⚖️", t: "Ideal weight", d: "Four formulas, one target zone", c: "#B8F08A" },
  { to: "/steps", em: "👟", t: "Steps to km", d: "Distance, time and calories", c: "#BDEBF2" },
  { to: "/water", em: "💧", t: "Water & Roza", d: "Fill the bottle, Ramadan plan", c: "#BDEBF2" },
  { to: "/body", em: "📏", t: "Body check", d: "Waist, body fat, hip ratio", c: "#F8C9A0" },
  { to: "/heart", em: "❤️", t: "Heart zones", d: "Pulse tap and training zones", c: "#FFB4C8" },
  { to: "/sleep", em: "😴", t: "Sleep calculator", d: "Wake up fresh at cycle ends", c: "#D9CCFB" },
  { to: "/burn", em: "🔥", t: "Calorie burn", d: "How long to burn off your biryani?", c: "#FFD3A8" },
  { to: "/bp", em: "🩺", t: "Blood pressure", d: "Check your reading", c: "#FFB4A0" },
  { to: "/plate", em: "🍽️", t: "Plate & sugar", d: "Build a plate, count spoons", c: "#FFE08A" },
  { to: "/myths", em: "🧠", t: "Myth or fact", d: "Quick game, 12 cards", c: "#B8F08A" },
  { to: "/diary", em: "📓", t: "Food diary", d: "Log meals, macros, CSV", c: "#FFF1B8" },
];

export default function Tools() {
  return (
    <>
      <PageHead eyebrow="All tools" title="Your health" em="toolkit" sub="Everything is free, works offline once loaded, and stays on your phone." />
      <div className="hub">
        {T.map((t, i) => (
          <motion.div key={t.to} className={t.feat ? "tool-wrap feat" : "tool-wrap"} style={t.feat ? { gridColumn: "1/-1" } : undefined} initial={{ opacity: 0, y: 24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: i * 0.045, type: "spring", stiffness: 260, damping: 22 }}>
            <Link href={t.to} className="tool" style={{ ["--c" as string]: t.c, minHeight: t.feat ? 0 : undefined }}><span className="em">{t.em}</span><b>{t.t}</b><span className="d">{t.d}</span><span className="arr">→</span></Link>
          </motion.div>
        ))}
      </div>
    </>
  );
}
