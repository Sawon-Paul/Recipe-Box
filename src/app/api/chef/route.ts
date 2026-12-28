import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, parseIngredient } from "@/lib/recipes";

// The key stays on the server. Only signed-in users can ask, and only a few times a minute.
const LIMIT = 8, WINDOW = 60_000;
const recent = new Map<string, number[]>();

const SYSTEM = `You are a practical home-cooking assistant. Only help with food and cooking.
Reply with one JSON object and nothing else.
If a recipe would help: {"text": "one or two sentences", "recipe": {"title": "", "cooking_time": "30 min", "servings": "4", "category": "${CATEGORIES.join("|")}", "ingredients": ["1 cup rice"], "steps": ["..."]}}
For any other cooking question: {"text": "a short, useful answer"}`;

const text = (v: unknown, max: number) => String(v ?? "").slice(0, max);

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const question = text(body?.question, 400).trim();
  if (!question) return NextResponse.json({ error: "Type a question first." }, { status: 400 });

  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return NextResponse.json({ error: "AI Chef isn't set up on this site yet." }, { status: 503 });

  const now = Date.now(), calls = (recent.get(user.id) ?? []).filter((t) => now - t < WINDOW);
  if (calls.length >= LIMIT) return NextResponse.json({ error: "That's a lot of questions. Try again in a minute." }, { status: 429 });
  recent.set(user.id, [...calls, now]);

  try {
    const res = await fetch(process.env.OPENROUTER_URL ?? "https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Title": "Recipe Box" },
      body: JSON.stringify({ model: process.env.OPENROUTER_MODEL ?? "google/gemini-2.0-flash-001", max_tokens: 1500, response_format: { type: "json_object" }, messages: [{ role: "system", content: SYSTEM }, { role: "user", content: question }] }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`OpenRouter answered ${res.status}`);
    const content = text((await res.json()).choices?.[0]?.message?.content, 20_000);
    let reply;
    try { reply = JSON.parse(content.replace(/^```(?:json)?\s*|\s*```$/g, "")); } catch { reply = { text: content }; }
    const r = reply.recipe;
    return NextResponse.json({
      text: text(reply.text, 6000),
      recipe: r?.title ? {
        title: text(r.title, 120), cooking_time: text(r.cooking_time, 40), servings: text(r.servings, 40),
        category: CATEGORIES.includes(r.category) ? r.category : "Dinner",
        ingredients: (Array.isArray(r.ingredients) ? r.ingredients : []).slice(0, 40).map((line: unknown, i: number) => ({ id: `ai-${i}`, ...parseIngredient(text(line, 160)) })).filter((i: { name?: string }) => i.name),
        instructions: (Array.isArray(r.steps) ? r.steps : []).slice(0, 40).map((s: unknown) => text(s, 800)).join("\n"),
      } : null,
    });
  } catch (error) {
    console.error("AI Chef:", error);
    return NextResponse.json({ error: "AI Chef didn't answer. Try again in a moment." }, { status: 502 });
  }
}
