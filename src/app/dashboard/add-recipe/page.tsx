import type { Metadata } from "next";
import AddRecipe from "./AddRecipe";

export const metadata: Metadata = { title: "Add a recipe" };
export default async function AddRecipePage({ searchParams }: { searchParams: Promise<{ draft?: string }> }) {
  return <AddRecipe useDraft={!!(await searchParams).draft} />;
}
