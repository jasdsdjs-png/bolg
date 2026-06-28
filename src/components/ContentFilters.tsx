"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { ContentItem } from "@/lib/content";
import { formatDate } from "@/lib/format";

export function ContentFilters({ items, kind }: { items: ContentItem[]; kind: "blog" | "notes" }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("全部");
  const tags = ["全部", ...Array.from(new Set(items.flatMap((item) => item.tags)))];

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchTag = tag === "全部" || item.tags.includes(tag);
      const haystack = `${item.title} ${item.summary} ${item.tags.join(" ")} ${item.category}`.toLowerCase();
      return matchTag && (!lower || haystack.includes(lower));
    });
  }, [items, query, tag]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between dark:border-white/10 dark:bg-white/[0.04]">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 w-full rounded-md border border-zinc-200 bg-zinc-50 pl-10 pr-3 text-sm outline-none transition focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
            placeholder="搜索标题、标签或摘要"
          />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1 md:max-w-xl">
          {tags.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTag(item)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm transition ${
                item === tag
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "border border-zinc-200 text-zinc-600 hover:border-teal-300 dark:border-white/10 dark:text-zinc-300"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.map((item) => (
          <Link key={item.slug} href={kind === "blog" ? `/blog/${item.slug}` : "#"} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-teal-300 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-teal-400">
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <span>{formatDate(item.date)}</span>
              <span>{item.category}</span>
              <span>{item.readingTime}</span>
            </div>
            <h2 className="mt-3 text-xl font-semibold text-zinc-950 dark:text-white">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{item.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {item.tags.map((itemTag) => (
                <span key={itemTag} className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600 dark:bg-white/10 dark:text-zinc-300">#{itemTag}</span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
