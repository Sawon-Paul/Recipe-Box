import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { minutesFrom, servingsFrom, type Recipe } from "@/lib/recipes";
import Filters from "./Filters";
import Pagination from "./Pagination";
import RecipeCard from "./RecipeCard";

export const metadata: Metadata = { title: "Recipes" };
const PER_PAGE = 12;
type Params = { page?: string; sort?: string; query?: string; favorites?: string; category?: string };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase.from("recipes").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
  if (error) throw new Error("Could not load recipes");

  const all = data as Recipe[], q = (params.query ?? "").toLowerCase();
  const found = all.filter((r) =>
    (!q || r.title?.toLowerCase().includes(q) || (r.ingredients ?? []).some((i) => i?.name?.toLowerCase().includes(q))) &&
    (params.favorites !== "true" || r.is_favorite) && (!params.category || r.category === params.category));
  const unknownLast = (n: number) => n || Infinity;
  const by: Record<string, (a: Recipe, b: Recipe) => number> = {
    title: (a, b) => a.title.localeCompare(b.title),
    time_asc: (a, b) => unknownLast(minutesFrom(a.cooking_time)) - unknownLast(minutesFrom(b.cooking_time)) || 0,
    ingredients_asc: (a, b) => (a.ingredients?.length ?? 0) - (b.ingredients?.length ?? 0),
    servings_asc: (a, b) => unknownLast(servingsFrom(a.servings)) - unknownLast(servingsFrom(b.servings)) || 0,
  };
  if (params.sort && by[params.sort]) found.sort(by[params.sort]);
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE)), page = Math.min(Math.max(1, Math.floor(Number(params.page)) || 1), pages);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">Your recipes</h1>
        <Link href="/dashboard/add-recipe" className="btn"><Plus size={20} aria-hidden /> Add a recipe</Link>
      </div>
      {all.length > 0 && <Filters />}
      {found.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((r) => <li key={r.id}><RecipeCard recipe={r} /></li>)}</ul>
      ) : (
        <div className="index-card mx-auto max-w-lg p-8">
          <h2 className="red-rule pb-3 text-2xl">{all.length ? "Nothing matches" : "Your box is empty"}</h2>
          <p className="py-4 text-soft">{all.length ? "Try another word, or clear the filters to see every recipe." : "Add a recipe you already know by heart. You can paste the ingredients in one go."}</p>
          {all.length ? <Link href="/dashboard" className="btn btn-plain">Clear filters</Link> : <Link href="/dashboard/add-recipe" className="btn">Add your first recipe</Link>}
        </div>
      )}
      {pages > 1 && <Pagination page={page} pages={pages} params={params} />}
    </>
  );
}
