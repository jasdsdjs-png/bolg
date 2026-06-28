import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CalendarDays, FolderOpen, PenLine, Tag } from "lucide-react";
import { getBlogPosts } from "@/lib/blog";
import { getContent, type ContentItem } from "@/lib/content";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "归档",
  description: "按时间汇总博客和文章内容。",
};

export const dynamic = "force-dynamic";

type ArchiveItem = ContentItem & {
  href: string;
  typeLabel: string;
};

function byYear(items: ArchiveItem[]) {
  return items.reduce<Record<string, ArchiveItem[]>>((groups, item) => {
    const year = new Date(item.date).getFullYear().toString();
    groups[year] = groups[year] ?? [];
    groups[year].push(item);
    return groups;
  }, {});
}

function uniqueCount(items: ArchiveItem[], getter: (item: ArchiveItem) => string[]) {
  return new Set(items.flatMap(getter)).size;
}

export default function ArchivePage() {
  const articles: ArchiveItem[] = getContent("article").map((item) => ({
    ...item,
    href: "/articles",
    typeLabel: "文章",
  }));
  const posts: ArchiveItem[] = getBlogPosts().map((item) => ({
    ...item,
    href: `/blog/${item.slug}`,
    typeLabel: "博客",
  }));
  const items = [...articles, ...posts].sort((a, b) => Number(new Date(b.date)) - Number(new Date(a.date)));
  const groups = byYear(items);
  const years = Object.keys(groups).sort((a, b) => Number(b) - Number(a));
  const latestYear = years[0] ?? "暂无";

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
        <aside>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">Archive</p>
          <h1 className="mt-3 text-4xl font-semibold text-zinc-950 dark:text-white">归档</h1>
          <p className="mt-5 leading-8 text-zinc-600 dark:text-zinc-300">
            把博客和文章收在一个时间线里，用来回看写作轨迹、主题反复和阶段性关注。
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              { label: "内容", value: formatNumber(items.length), icon: FolderOpen },
              { label: "标签", value: formatNumber(uniqueCount(items, (item) => item.tags)), icon: Tag },
              { label: "年份", value: formatNumber(years.length), icon: CalendarDays },
              { label: "最新", value: latestYear, icon: PenLine },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="mb-3 grid size-9 place-items-center rounded-md bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-200">
                    <Icon size={18} />
                  </div>
                  <p className="text-2xl font-semibold text-zinc-950 dark:text-white">{stat.value}</p>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </aside>

        <div className="space-y-8">
          {years.length === 0 && (
            <div className="rounded-lg border border-zinc-200 bg-white p-6 text-zinc-600 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300">
              暂无可归档内容。
            </div>
          )}
          {years.map((year) => (
            <section key={year} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-white/10">
                <h2 className="text-2xl font-semibold text-zinc-950 dark:text-white">{year}</h2>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">{groups[year].length} 篇</span>
              </div>
              <div className="divide-y divide-zinc-200 dark:divide-white/10">
                {groups[year].map((item) => (
                  <Link key={`${item.kind}-${item.slug}`} href={item.href} className="group grid gap-3 py-5 md:grid-cols-[120px_1fr]">
                    <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                      {item.kind === "article" ? <BookOpen size={16} /> : <PenLine size={16} />}
                      <span>{formatDate(item.date)}</span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-teal-50 px-2 py-1 text-xs font-medium text-teal-700 dark:bg-teal-400/10 dark:text-teal-200">{item.typeLabel}</span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">{item.category}</span>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold text-zinc-950 transition group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-200">{item.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{item.summary}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span key={tag} className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-white/10 dark:text-zinc-400">#{tag}</span>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
