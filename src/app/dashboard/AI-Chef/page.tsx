"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ingredientLabel, stepsFrom, type RecipeDraft } from "@/lib/recipes";

const IDEAS = ["Dinner with chicken and broccoli in 30 minutes", "What can I use instead of buttermilk?", "Something sweet with ripe bananas", "How do I keep rice from sticking?"];

export default function AIChefPage() {
  const router = useRouter(), [question, setQuestion] = useState(""), [asked, setAsked] = useState("");
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [reply, setReply] = useState<{ text: string; recipe: RecipeDraft | null } | null>(null);
  const ask = async (q: string) => {
    if (!q.trim() || busy) return;
    setQuestion(q); setAsked(q); setBusy(true); setError(""); setReply(null);
    try {
      const res = await fetch("/api/chef", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q }) });
      const data = await res.json(); if (!res.ok) setError(data.error); else setReply(data);
    } catch { setError("AI Chef didn't answer. Check your connection and try again."); }
    setBusy(false);
  };
  const save = () => { sessionStorage.setItem("recipe-draft", JSON.stringify(reply!.recipe)); router.push("/dashboard/add-recipe?draft=1"); };
  const r = reply?.recipe;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl sm:text-4xl">Ask AI Chef</h1>
      <p className="mt-2 text-lg text-soft">Say what you have or what went wrong. If it suggests a recipe, you can save it to your box.</p>
      <form className="mt-6 flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); ask(question); }}>
        <label className="flex-1"><span className="sr-only">Your cooking question</span><input className="field text-lg" maxLength={400} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="I have eggs, rice and spinach" /></label>
        <button className="btn" disabled={busy || !question.trim()}>{busy ? "Thinking…" : "Ask"}</button>
      </form>
      {!asked && <ul className="mt-6 grid gap-2 sm:grid-cols-2">{IDEAS.map((i) => <li key={i}><button className="index-card h-full w-full px-4 py-3 text-left hover:border-leaf" onClick={() => ask(i)}>{i}</button></li>)}</ul>}
      <div aria-live="polite" className="mt-6">
        {busy && <div className="skeleton h-40"><span className="sr-only">AI Chef is thinking</span></div>}
        {error && <p className="index-card border-[#dba79f] p-5">{error}</p>}
        {reply && <article className="index-card p-5 sm:p-8">
          {r && <h2 className="red-rule mb-4 pb-3 text-2xl">{r.title}</h2>}
          <p className="whitespace-pre-wrap text-lg">{reply.text}</p>
          {r && <><p className="mt-3 text-soft">{[r.category, r.cooking_time, r.servings && `Serves ${r.servings}`].filter(Boolean).join(", ")}</p>
            <ul className="ruled mt-4">{r.ingredients.map((i) => <li key={i.id} className="py-2">{ingredientLabel(i)}</li>)}</ul>
            <ol className="mt-5 list-decimal space-y-2 pl-6">{stepsFrom(r.instructions).map((s, n) => <li key={n}>{s}</li>)}</ol>
            <button className="btn mt-6" onClick={save}>Save to my box</button></>}
          <p className="mt-5 text-sm text-soft">AI can be wrong. Check cooking times for meat and any allergies yourself.</p>
        </article>}
      </div>
    </div>
  );
}
