"use client";
import { useRef, useState, type ReactNode } from "react";
import { Download, Share2 } from "lucide-react";
import { Btn, toast, party } from "./ui";
import { Logo } from "./graphics";

export interface ShareData {
  kicker: string; big: string; unit?: string; pill: string; pillColor: string; line: string;
  stats: [string, string][]; text: string; file: string; accent?: string;
  theme?: "green" | "blue" | "sun" | "coral"; emoji?: string;
}
const THEMES = {
  green: { bg: "#0B3D2A", a: "#C8F169", b: "#FF7A59" }, blue: { bg: "#0B3B5A", a: "#3CCBDD", b: "#C8F169" },
  sun: { bg: "#5A3A0B", a: "#FFC83D", b: "#FF7A59" }, coral: { bg: "#5A1F17", a: "#FF7A59", b: "#FFC83D" },
} as const;

/** Off-screen result card rendered to a PNG for sharing or saving. */
export function ShareCard({ data, innerRef }: { data: ShareData; innerRef: React.Ref<HTMLDivElement> }) {
  const th = THEMES[data.theme ?? "green"];
  return (
    <div ref={innerRef} style={{ position: "fixed", left: -10000, top: 0, width: 1080, height: 1350, background: th.bg, color: "#fff", fontFamily: "'Bricolage Grotesque', Inter, system-ui, sans-serif", overflow: "hidden", padding: 80, boxSizing: "border-box" }}>
      <div style={{ position: "absolute", width: 560, height: 520, borderRadius: "58% 42% 61% 39%/45% 57% 43% 55%", background: th.a, opacity: 0.2, right: -160, top: -160 }} />
      <div style={{ position: "absolute", width: 460, height: 420, borderRadius: "50%", background: th.b, opacity: 0.25, left: -160, bottom: -120 }} />
      {data.emoji && <div style={{ position: "absolute", right: 60, top: 330, fontSize: 380, opacity: 0.18, lineHeight: 1 }}>{data.emoji}</div>}
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 18 }}><Logo size={72} /><span style={{ fontSize: 52, fontWeight: 800, letterSpacing: -1 }}>Sehat<span style={{ color: "#FF7A59" }}>Plate</span></span></div>
      <div style={{ position: "relative", marginTop: 90, fontSize: 30, letterSpacing: 6, textTransform: "uppercase", opacity: 0.75, fontWeight: 700 }}>{data.kicker}</div>
      <div style={{ position: "relative", marginTop: 14, display: "flex", alignItems: "baseline", gap: 18 }}><span style={{ fontSize: 300, fontWeight: 800, lineHeight: 0.95, letterSpacing: -10 }}>{data.big}</span>{data.unit && <span style={{ fontSize: 64, opacity: 0.8, fontWeight: 700 }}>{data.unit}</span>}</div>
      <div style={{ position: "relative", marginTop: 24 }}><span style={{ display: "inline-block", background: data.pillColor, color: "#11271c", fontSize: 54, fontWeight: 800, padding: "10px 46px", borderRadius: 999, border: "6px solid #11271c" }}>{data.pill}</span></div>
      <div style={{ position: "relative", marginTop: 40, fontSize: 38, lineHeight: 1.35, opacity: 0.92, fontFamily: "Inter, system-ui, sans-serif", fontWeight: 500, maxWidth: 880 }}>{data.line}</div>
      <div style={{ position: "relative", marginTop: 56, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {data.stats.map(([k, v]) => <div key={k} style={{ background: "#fff", color: "#11271c", borderRadius: 30, padding: "26px 34px", border: "6px solid #11271c" }}><div style={{ fontSize: 56, fontWeight: 800 }}>{v}</div><div style={{ fontSize: 26, fontFamily: "Inter, system-ui, sans-serif", fontWeight: 600, color: "#5f6d64" }}>{k}</div></div>)}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, bottom: 70, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "Inter, system-ui, sans-serif", fontSize: 30, fontWeight: 700 }}>
        <span style={{ color: th.a }}>Check yours free, no sign-up</span><span style={{ opacity: 0.8 }}>{location.host}</span>
      </div>
    </div>
  );
}

export function useShare(data: ShareData) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const render = async (): Promise<Blob | null> => {
    if (!ref.current) return null;
    const { toBlob } = await import("html-to-image");
    return toBlob(ref.current, { pixelRatio: 1, cacheBust: true, width: 1080, height: 1350, style: { left: "0", position: "static" } });
  };
  const download = async () => {
    setBusy(true);
    try { const b = await render(); if (!b) throw new Error("render"); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = data.file; a.click(); toast("Image saved"); party(40); }
    catch { toast("Couldn't make the image on this browser"); } finally { setBusy(false); }
  };
  const share = async () => {
    setBusy(true);
    try {
      const url = location.origin + location.pathname;
      const b = await render();
      const file = b ? new File([b], data.file, { type: "image/png" }) : null;
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: "SehatPlate", text: data.text + " " + url });
      else if (navigator.share) await navigator.share({ title: "SehatPlate", text: data.text, url });
      else { await navigator.clipboard.writeText(data.text + " " + url); toast("Result copied. Paste it anywhere."); }
    } catch (e) { if ((e as Error).name !== "AbortError") toast("Sharing isn't available here. Try Save image."); } finally { setBusy(false); }
  };
  return { ref, busy, download, share };
}

export function ShareBar({ data, extra, shareLabel = "Share result", saveLabel = "Save image" }: { data: ShareData; extra?: ReactNode; shareLabel?: string; saveLabel?: string }) {
  const { ref, busy, download, share } = useShare(data);
  return (
    <>
      <ShareCard data={data} innerRef={ref} />
      <div className="acts" style={{ marginTop: 14 }}>
        <Btn variant="li" size="sm" onClick={share} disabled={busy}><Share2 size={16} /> {shareLabel}</Btn>
        <Btn variant="ghost" size="sm" onClick={download} disabled={busy}><Download size={16} /> {saveLabel}</Btn>
        {extra}
      </div>
    </>
  );
}
