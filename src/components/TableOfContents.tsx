import type { TocHeading } from "@/lib/content";

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  if (!headings.length) return null;

  return (
    <aside className="hidden xl:block">
      <div className="sticky top-24 rounded-lg border border-zinc-200 bg-white/75 p-4 text-sm shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <p className="mb-3 font-semibold text-zinc-950 dark:text-white">目录</p>
        <nav className="space-y-2">
          {headings.map((heading) => (
            <a
              key={`${heading.id}-${heading.text}`}
              href={`#${heading.id}`}
              className={`block leading-6 text-zinc-500 transition hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-200 ${heading.level === 3 ? "pl-4" : ""}`}
            >
              {heading.text}
            </a>
          ))}
        </nav>
      </div>
    </aside>
  );
}