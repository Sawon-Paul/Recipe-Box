import Image from "next/image";
import Link from "next/link";
import { ingredientLabel, servingsLabel, timeLabel, type Recipe } from "@/lib/recipes";
import FavoriteButton from "./FavoriteButton";

export default function RecipeCard({ recipe: r }: { recipe: Recipe }) {
  const lines = (r.ingredients ?? []).filter((i) => i?.name), shown = r.image_url ? 2 : 5;
  return (
    <article className="index-card group relative flex h-full flex-col overflow-hidden transition-transform hover:-translate-y-1">
      {r.image_url && <div className="relative h-40"><Image src={r.image_url} alt="" fill sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw" className="object-cover" unoptimized={r.image_url.startsWith("http:")} /></div>}
      <div className="flex flex-1 flex-col px-5 pb-4 pt-3">
        <div className="red-rule flex items-center justify-between gap-2 pb-1">
          <h2 className="min-w-0 text-xl leading-tight"><Link href={`/dashboard/recipe/${r.id}`} className="after:absolute after:inset-0 group-hover:text-leaf">{r.title}</Link></h2>
          <div className="relative z-10 -mr-2"><FavoriteButton id={r.id} title={r.title} initial={!!r.is_favorite} /></div>
        </div>
        <ul className="ruled mb-3">
          {lines.slice(0, shown).map((i, n) => <li key={n} className="truncate py-1.5 text-[.95rem]">{ingredientLabel(i)}</li>)}
          {lines.length > shown && <li className="py-1.5 text-[.95rem] text-soft">and {lines.length - shown} more</li>}
        </ul>
        <p className="mt-auto text-sm text-soft">{[r.category, timeLabel(r.cooking_time), servingsLabel(r.servings)].filter(Boolean).join(", ")}</p>
      </div>
    </article>
  );
}
