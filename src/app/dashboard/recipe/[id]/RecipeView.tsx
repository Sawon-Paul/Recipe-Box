"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarPlus, Copy, CookingPot, Minus, Pencil, Plus, Printer } from "lucide-react";
import { useNotice } from "@/components/Notice";
import { ingredientLabel, scaleQty, servingsFrom, stepsFrom, timeLabel, type Recipe } from "@/lib/recipes";
import FavoriteButton from "../../FavoriteButton";
import CookMode from "./CookMode";

export default function RecipeView({ recipe: r }: { recipe: Recipe }) {
  const base = servingsFrom(r.servings), [people, setPeople] = useState(base), [cooking, setCooking] = useState(false);
  const notice = useNotice(), steps = stepsFrom(r.instructions), factor = base ? people / base : 1;
  const items = (r.ingredients ?? []).filter((i) => i?.name).map((i) => ({ ...i, qty: scaleQty(i.qty, factor) }));
  const copy = async () => {
    const text = [r.title, "", ...items.map((i) => `- ${ingredientLabel(i)}`), "", ...steps.map((s, n) => `${n + 1}. ${s}`)].join("\n");
    try { await navigator.clipboard.writeText(text); notice("Recipe copied"); } catch { notice("Your browser blocked copying."); }
  };
  if (cooking) return <CookMode title={r.title} steps={steps} items={items.map(ingredientLabel)} onClose={() => setCooking(false)} />;
  return (
    <article className="index-card overflow-hidden">
      {r.image_url && <div className="relative h-56 sm:h-80"><Image src={r.image_url} alt="" fill priority sizes="1200px" className="object-cover" unoptimized={r.image_url.startsWith("http:")} /></div>}
      <div className="p-5 sm:p-9">
        <div className="red-rule flex items-start justify-between gap-3 pb-3"><h1 className="text-3xl sm:text-5xl">{r.title}</h1><FavoriteButton id={r.id} title={r.title} initial={!!r.is_favorite} /></div>
        <p className="py-4 text-lg text-soft">{[r.category, timeLabel(r.cooking_time)].filter(Boolean).join(", ")}</p>
        <div className="no-print flex flex-wrap gap-2">
          {steps.length > 0 && <button className="btn" onClick={() => setCooking(true)}><CookingPot size={19} aria-hidden /> Start cooking</button>}
          <Link className="btn btn-plain" href={`/dashboard/meal-planner?add=${r.id}`}><CalendarPlus size={18} aria-hidden /> Plan it</Link>
          <Link className="btn btn-plain" href={`/dashboard/edit/${r.id}`}><Pencil size={17} aria-hidden /> Edit</Link>
          <button className="icon-btn" onClick={() => print()} aria-label="Print" title="Print"><Printer size={20} /></button>
          <button className="icon-btn" onClick={copy} aria-label="Copy as text" title="Copy as text"><Copy size={20} /></button>
        </div>
        <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl">Ingredients</h2>
              {base > 0 && <div className="flex items-center" role="group" aria-label="Servings">
                <button className="icon-btn no-print" disabled={people <= 1} onClick={() => setPeople(people - 1)} aria-label="Fewer servings"><Minus size={18} /></button>
                <span aria-live="polite" className="min-w-16 text-center font-semibold">Serves {people}</span>
                <button className="icon-btn no-print" disabled={people >= 99} onClick={() => setPeople(people + 1)} aria-label="More servings"><Plus size={18} /></button>
              </div>}
            </div>
            <ul className="ruled mt-2 text-lg">{items.map((i, n) => <li key={n} className="py-2">{ingredientLabel(i)}</li>)}</ul>
            {!items.length && <p className="text-soft">No ingredients yet.</p>}
          </section>
          <section>
            <h2 className="text-2xl">Method</h2>
            <ol className="mt-3 space-y-4 text-lg">{steps.map((s, n) => <li key={n} className="grid grid-cols-[2rem_1fr]"><span className="font-display font-bold text-rule">{n + 1}</span><span className="max-w-prose">{s}</span></li>)}</ol>
            {!steps.length && <p className="text-soft">No method yet. Edit the recipe to add one step per line.</p>}
          </section>
        </div>
      </div>
    </article>
  );
}
