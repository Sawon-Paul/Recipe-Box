"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="index-card mx-auto max-w-lg p-8" role="alert">
      <h1 className="red-rule pb-3 text-2xl">This page didn&rsquo;t load</h1>
      <p className="py-4 text-soft">Your recipes are safe. Check your connection, then try again.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
