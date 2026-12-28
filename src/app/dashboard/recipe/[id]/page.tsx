import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Recipe } from "@/lib/recipes";
import RecipeView from "./RecipeView";

async function load(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("recipes").select("*").eq("id", id).maybeSingle();
  return data as Recipe | null;
}
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: (await load((await params).id))?.title ?? "Recipe" }; }
export default async function RecipePage({ params }: Props) {
  const recipe = await load((await params).id);
  if (!recipe) notFound();
  return <RecipeView recipe={recipe} />;
}
