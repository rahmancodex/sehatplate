"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Btn, Card, PageHead, party } from "../components/ui";
import { MYTHS } from "../data/content";

export default function Myths() {
  const [i, setI] = useState(0), [flip, setFlip] = useState(false), [score, setScore] = useState(0), [res, setRes] = useState<boolean | null>(null);
  const done = i >= MYTHS.length, m = MYTHS[Math.min(i, MYTHS.length - 1)];
  const answer = (fact: boolean) => { if (flip) return; const ok = fact === m.fact; setRes(ok); setFlip(true); if (ok) { setScore((s) => s + 1); if (score + 1 === MYTHS.length) party(150); } };
  const next = () => { setFlip(false); setRes(null); setI((x) => x + 1); if (i + 1 === MYTHS.length) party(score >= 9 ? 160 : 60); };
  const reset = () => { setI(0); setScore(0); setFlip(false); setRes(null); };
  return (
    <>
      <PageHead eyebrow="Quick game" title="Myth or" em="fact?" sub={`Card ${Math.min(i + 1, MYTHS.length)} of ${MYTHS.length} · Score ${score}`} />
      {done ? (
        <Card style={{ textAlign: "center" }}><div className="bigscore">{score}<span style={{ fontSize: ".4em" }}>/{MYTHS.length}</span></div><h3 style={{ marginTop: 10 }}>{score >= 10 ? "Health champion! 🏆" : score >= 7 ? "Well done! 👏" : "Good start, play again 💪"}</h3><div className="acts" style={{ justifyContent: "center" }}><Btn variant="li" onClick={reset}>Play again</Btn></div></Card>
      ) : (
        <div className="cards3d"><AnimatePresence mode="wait">
          <motion.div key={i} initial={{ x: 80, opacity: 0, rotate: 4 }} animate={{ x: 0, opacity: 1, rotate: 0 }} exit={{ x: -80, opacity: 0, rotate: -4 }}>
            <div className={"flip" + (flip ? " fl" : "")}>
              <div style={{ background: "#fff" }}><div className="tag muted">Is this true?</div><div className="q">“{m.q}”</div></div>
              <div className="fr" style={{ background: res ? "var(--lime)" : "#FFB4A0" }}><div className="tag">{res ? "✓ Correct" : "✗ Not quite"} · it's a {m.fact ? "FACT" : "MYTH"}</div><div style={{ fontWeight: 600 }}>{m.why}</div></div>
            </div>
            {!flip ? <div className="mf"><Btn variant="or" onClick={() => answer(false)}>🙅 Myth</Btn><Btn variant="li" onClick={() => answer(true)}>✅ Fact</Btn></div> : <div className="mf"><Btn onClick={next}>{i + 1 === MYTHS.length ? "See score" : "Next card →"}</Btn></div>}
          </motion.div>
        </AnimatePresence></div>
      )}
    </>
  );
}
