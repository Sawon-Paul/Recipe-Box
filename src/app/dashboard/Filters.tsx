"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Heart, Search } from "lucide-react";
import { useDebouncedCallback } from "use-debounce";
import { CATEGORIES } from "@/lib/recipes";

export default function Filters() {
  const params = useSearchParams(), router = useRouter(), path = usePathname();
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.delete("page");
    router.replace(`${path}?${next}`, { scroll: false });
  };
  const search = useDebouncedCallback((v: string) => set("query", v.trim()), 300);
  const category = params.get("category") ?? "", fav = params.get("favorites") === "true";
  const chip = "min-h-11 rounded-md border px-4 font-medium whitespace-nowrap aria-pressed:border-leaf aria-pressed:bg-leaf aria-pressed:text-white border-[#9fb096] bg-card hover:border-leaf";
  return (
    <div className="mb-8 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1"><span className="sr-only">Search recipes and ingredients</span>
          <Search size={18} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" />
          <input type="search" className="field pl-10" placeholder="Search a recipe or ingredient" defaultValue={params.get("query") ?? ""} onChange={(e) => search(e.target.value)} />
        </label>
        <label className="flex items-center gap-2"><span className="whitespace-nowrap font-medium">Sort by</span>
          <select className="field" value={params.get("sort") ?? "newest"} onChange={(e) => set("sort", e.target.value === "newest" ? "" : e.target.value)}>
            <option value="newest">Newest</option><option value="title">Name</option><option value="time_asc">Quickest</option><option value="ingredients_asc">Fewest ingredients</option><option value="servings_asc">Fewest servings</option>
          </select>
        </label>
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <button className={chip} aria-pressed={!category} onClick={() => set("category", "")}>All</button>
        {CATEGORIES.map((c) => <button key={c} className={chip} aria-pressed={category === c} onClick={() => set("category", category === c ? "" : c)}>{c}</button>)}
        <button className={`${chip} inline-flex items-center gap-2`} aria-pressed={fav} onClick={() => set("favorites", fav ? "" : "true")}><Heart size={16} aria-hidden fill={fav ? "currentColor" : "none"} />Favourites</button>
      </div>
    </div>
  );
}
