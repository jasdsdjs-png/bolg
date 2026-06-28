"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { CalendarDays, Eye, Heart, MessageCircle, Search, Tag, Type } from "lucide-react";
import { useMemo, useState } from "react";
import type { ContentItem, ContentKind } from "@/lib/content";
import { formatDate, formatNumber } from "@/lib/format";

export function EntryList({ items, kind }: { items: ContentItem[]; kind: ContentKind }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("全部");
  const tags = ["全部", ...Array.from(new Set(items.flatMap((item) => item.tags)))];

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTag = tag === "全部" || item.tags.includes(tag);
      const haystack = `${item.title} ${item.summary} ${item.category} ${item.tags.join(" ")}`.toLowerCase();
      return matchesTag && (!lower || haystack.includes(lower));
    });
  }, [items, query, tag]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm md:flex-row md:items-center dark:border-white/10 dark:bg-white/[0.04]">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="h-11 w-full rounded-md border border-zinc-200 bg-zinc-50 pl-10 pr-3 text-sm outline-none transition focus:border-zinc-950 dark:border-white/10 dark:bg-zinc-950 dark:text-white" placeholder="搜索文章" />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1 md:max-w-md">
          {tags.map((item) => (
            <button key={item} type="button" onClick={() => setTag(item)} className={`h-9 shrink-0 rounded-md px-3 text-sm transition ${item === tag ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950" : "border border-zinc-200 text-zinc-600 hover:border-zinc-950 dark:border-white/10 dark:text-zinc-300"}`}>{item}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-200 bg-white p-8 text-sm text-zinc-500 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
          还没有可阅读的博客。作者发布后会显示在这里。
        </div>
      ) : null}

      {filtered.map((item) => (
        <Link key={item.slug} href={`/${kind}/${item.slug}`} className="group flex overflow-hidden rounded-lg border border-zinc-200 bg-white text-zinc-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-zinc-200/60 max-sm:flex-col dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 dark:hover:shadow-black/20">
          {item.displayImage && (
            <div className="h-[170px] w-[230px] shrink-0 overflow-hidden bg-zinc-100 max-sm:w-full dark:bg-zinc-900">
              <img src={item.displayImage} alt={`${item.title}封面`} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
            </div>
          )}
          <div className="relative flex min-w-0 flex-1 flex-col justify-center p-5">
            <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
              <span className="font-medium text-zinc-600 dark:text-zinc-300">{item.category}</span>
              <span className="inline-flex items-center gap-1"><CalendarDays size={13} />{formatDate(item.date)}</span>
            </div>
            <h2 className="font-serif text-[18px] font-bold leading-snug text-zinc-950 line-clamp-2 dark:text-white">{item.title}</h2>
            <p className="mt-2 line-clamp-2 text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-300">{item.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.tags.map((tagItem) => <span key={tagItem} className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-500 dark:bg-white/10 dark:text-zinc-400"><Tag size={11} />{tagItem}</span>)}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1"><Eye size={14} />{formatNumber(item.views)}</span>
              <span className="inline-flex items-center gap-1"><MessageCircle size={14} />{formatNumber(item.comments)}</span>
              <span className="inline-flex items-center gap-1"><Heart size={14} />{formatNumber(item.likes)}</span>
              <span className="inline-flex items-center gap-1"><Type size={14} />{formatNumber(item.wordCount)} 字</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
