"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Calculator, Dumbbell, Flame, LayoutGrid, NotebookPen } from "lucide-react";
import { Logo } from "./graphics";
import { Toaster } from "./ui";
import { useStore } from "../store/useStore";
import ChatWidget from "./ChatWidget";

const NAV = [
  { to: "/", label: "BMI", icon: Calculator },
  { to: "/protein", label: "Protein", icon: Dumbbell },
  { to: "/calories", label: "Calories", icon: Flame },
  { to: "/diary", label: "Diary", icon: NotebookPen },
  { to: "/tools", label: "More", icon: LayoutGrid },
] as const;

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "/";
  const [ready, setReady] = useState(false);
  useEffect(() => { useStore.getState().hydrate(); setReady(true); }, []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [path]);
  const active = (to: string) => (to === "/" ? path === "/" : path.startsWith(to));
  const isMore = !NAV.slice(0, 4).some((n) => active(n.to));
  return (
    <>
      <div className="bgfx"><i /><i /><i /></div>
      <header className="top"><div className="wrap">
        <Link className="brand" href="/"><Logo /><span>Sehat<b>Plate</b></span></Link>
        <nav className="topnav">
          {NAV.slice(0, 4).map((n) => <Link key={n.to} href={n.to} className={active(n.to) ? "on" : ""}>{n.label}</Link>)}
          <Link href="/water" className={active("/water") ? "on" : ""}>Water</Link>
          <Link href="/report" className={active("/report") ? "on" : ""}>Report</Link>
          <Link href="/tools" className={path === "/tools" ? "on" : ""}>All tools</Link>
        </nav>
      </div></header>
      <main className="wrap">{ready ? children : <div className="loading">Loading…</div>}</main>
      <footer className="foot wrap">
        <span className="credit"><span className="heart">❤</span> Designed &amp; built by <b>Muhammad Abdul Rahman</b></span><br />
        BS Computer Science · UMT Lahore · Health &amp; Well-being (HWB 101)<br />
        Free, no sign-up. Everything you enter stays on your phone.<br />
        <span className="xs">These tools give estimates for general wellbeing, not medical advice. See a doctor or dietitian for personal advice. · v3 Next.js</span>
      </footer>
      <nav className="tabbar">
        {NAV.map((n) => {
          const on = n.to === "/tools" ? isMore : active(n.to);
          return (
            <Link key={n.to} href={n.to} className={on ? "on" : ""}>
              {on && <motion.span layoutId="tabpill" className="tabpill" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <n.icon /><span>{n.label}</span>
            </Link>
          );
        })}
      </nav>
      {ready && <ChatWidget />}
      <Toaster />
    </>
  );
}
