import Link from "next/link";
export default function NotFound() {
  return <div className="index-card mx-auto max-w-lg p-8"><h1 className="red-rule pb-3 text-2xl">That recipe isn&rsquo;t in your box</h1><p className="py-4 text-soft">It may have been deleted.</p><Link href="/dashboard" className="btn">See your recipes</Link></div>;
}
