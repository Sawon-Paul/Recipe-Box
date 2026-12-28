"use client";
import Image from "next/image";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { createClient } from "@/lib/supabase/client";

const LINES = ["2 cups basmati rice", "500 g chicken, on the bone", "1 cup yoghurt", "3 onions, sliced thin", "Saffron and warm milk"];

function LoginButton() {
  const failed = useSearchParams().get("error");
  const [busy, setBusy] = useState(false), [error, setError] = useState(failed ? "Google sign-in didn't finish. Please try again." : "");
  const login = async () => {
    setBusy(true); setError("");
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/auth/callback` } });
    if (error) { setError("Couldn't reach Google. Check your connection and try again."); setBusy(false); }
  };
  return (
    <>
      <button onClick={login} disabled={busy} className="btn btn-plain mt-8 w-full text-lg sm:w-auto sm:px-8"><FcGoogle size={24} aria-hidden /> {busy ? "Opening Google…" : "Log in with Google"}</button>
      {error && <p role="alert" className="mt-4 font-medium text-[#a92a1a]">{error}</p>}
    </>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto grid min-h-svh max-w-6xl items-center gap-12 px-6 py-12 md:grid-cols-2">
      <div>
        <Image src="/nox.svg" alt="Recipe Box" width={190} height={190} priority className="-ml-8 -my-8" />
        <h1 className="mt-4 text-4xl leading-[1.05] sm:text-6xl">Your recipes, the week&rsquo;s meals, one shopping list</h1>
        <p className="mt-5 max-w-md text-lg text-soft">Save a recipe once. Drop it into the week. Recipe Box writes the shopping list and adds up the amounts.</p>
        <Suspense><LoginButton /></Suspense>
      </div>
      <div aria-hidden className="relative mx-auto hidden w-full max-w-md md:block">
        <div className="index-card absolute inset-0 translate-x-5 translate-y-5 rotate-3" />
        <div className="index-card relative p-7">
          <p className="red-rule pb-3 font-display text-2xl font-bold">Chicken biryani</p>
          <ul className="ruled text-lg">{LINES.map((l) => <li key={l} className="py-2.5">{l}</li>)}</ul>
          <p className="pt-4 text-soft">Serves 6, about 1 h 30 min</p>
        </div>
      </div>
    </main>
  );
}
