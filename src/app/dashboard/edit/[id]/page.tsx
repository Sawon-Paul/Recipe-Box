import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RecipeForm from "@/components/RecipeForm";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit recipe" };
export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data } = await supabase.from("recipes").select("*").eq("id", (await params).id).maybeSingle();
  if (!data) notFound();
  return <RecipeForm recipe={data} />;
}
