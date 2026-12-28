import Link from "next/link";

export default function Pagination({ page, pages, params }: { page: number; pages: number; params: Record<string, string | undefined> }) {
  const to = (n: number) => `/dashboard?${new URLSearchParams({ ...(Object.fromEntries(Object.entries(params).filter(([, v]) => v)) as Record<string, string>), page: String(n) })}`;
  return (
    <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">
      {page > 1 && <Link className="btn btn-plain" href={to(page - 1)}>Previous</Link>}
      <span>Page {page} of {pages}</span>
      {page < pages && <Link className="btn btn-plain" href={to(page + 1)}>Next</Link>}
    </nav>
  );
}
