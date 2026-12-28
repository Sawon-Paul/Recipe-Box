"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { timerFrom } from "@/lib/recipes";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
function chime() {
  try {
    const ctx = new AudioContext();
    [0, 0.35, 0.7].forEach((t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; o.connect(g).connect(ctx.destination); g.gain.setValueAtTime(0.25, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3); });
  } catch { /* no sound available */ }
}

/** One big step at a time. Keeps the screen on where the browser allows it. */
export default function CookMode({ title, steps, items, onClose }: { title: string; steps: string[]; items: string[]; onClose: () => void }) {
  const [n, setN] = useState(0), [endsAt, setEndsAt] = useState<number | null>(null), [left, setLeft] = useState(0), [done, setDone] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null), seconds = timerFrom(steps[n]);

  useEffect(() => {
    let lock: { release(): Promise<void> } | undefined;
    const keepOn = async () => { try { if (document.visibilityState === "visible") lock = await navigator.wakeLock?.request("screen"); } catch { /* not allowed */ } };
    keepOn(); document.addEventListener("visibilitychange", keepOn); heading.current?.focus();
    return () => { document.removeEventListener("visibilitychange", keepOn); lock?.release().catch(() => {}); };
  }, []);
  useEffect(() => {
    const keys = (e: KeyboardEvent) => { if (e.key === "ArrowRight") setN((v) => Math.min(v + 1, steps.length - 1)); if (e.key === "ArrowLeft") setN((v) => Math.max(v - 1, 0)); if (e.key === "Escape") onClose(); };
    addEventListener("keydown", keys); return () => removeEventListener("keydown", keys);
  }, [steps.length, onClose]);
  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => { const s = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)); setLeft(s); if (!s) { setEndsAt(null); setDone(true); chime(); } }, 250);
    return () => clearInterval(id);
  }, [endsAt]);

  return (
    <section className="fixed inset-0 z-50 flex flex-col bg-card" aria-label={`Cooking ${title}`}>
      <header className="red-rule flex items-center justify-between gap-4 px-5 py-3">
        <h1 ref={heading} tabIndex={-1} className="truncate text-xl outline-none">{title}</h1>
        <button className="icon-btn" onClick={onClose} aria-label="Stop cooking"><X /></button>
      </header>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center overflow-y-auto px-6 py-8">
        <p className="text-lg text-soft">Step {n + 1} of {steps.length}</p>
        <p aria-live="polite" className="mt-3 font-display text-3xl font-semibold leading-snug sm:text-5xl sm:leading-tight">{steps[n]}</p>
        <div className="mt-8 flex min-h-14 items-center gap-4 text-xl" >
          {endsAt ? <><span role="timer" className="font-display text-4xl font-bold tabular-nums">{clock(left)}</span><button className="btn btn-plain" onClick={() => setEndsAt(null)}>Stop timer</button></>
            : done ? <><strong role="alert">Time&rsquo;s up</strong><button className="btn btn-plain" onClick={() => setDone(false)}>OK</button></>
            : seconds && <button className="btn btn-plain" onClick={() => { setLeft(seconds); setEndsAt(Date.now() + seconds * 1000); }}>Start a {clock(seconds)} timer</button>}
        </div>
        <details className="mt-8 text-lg"><summary className="w-fit cursor-pointer font-semibold">Ingredients</summary><ul className="ruled mt-2">{items.map((i, k) => <li key={k} className="py-1.5">{i}</li>)}</ul></details>
      </div>
      <footer className="grid grid-cols-2 gap-3 border-t border-edge p-4">
        <button className="btn btn-plain min-h-14" disabled={!n} onClick={() => setN(n - 1)}>Back</button>
        {n < steps.length - 1 ? <button className="btn min-h-14" onClick={() => setN(n + 1)}>Next step</button> : <button className="btn min-h-14" onClick={onClose}>Finish</button>}
      </footer>
    </section>
  );
}
