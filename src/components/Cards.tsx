import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import type { ContentItem } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { FloatCard } from "./Motion";

export function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold text-zinc-950 sm:text-4xl dark:text-white">{title}</h2>
      <p className="mt-3 text-base leading-7 text-zinc-600 dark:text-zinc-300">{description}</p>
    </div>
  );
}

export function ArticleCard({ item }: { item: ContentItem }) {
  return (
    <FloatCard className="h-full">
      <Link
        href={`/blog/${item.slug}`}
        className="flex h-full flex-col rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-teal-300 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-teal-400"
      >
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="rounded-full bg-teal-50 px-3 py-1 font-medium text-teal-700 dark:bg-teal-400/10 dark:text-teal-200">{item.category}</span>
          <span className="inline-flex items-center gap-1"><CalendarDays size={14} />{formatDate(item.date)}</span>
          <span>{item.readingTime}</span>
        </div>
        <h3 className="mt-4 text-xl font-semibold text-zinc-950 dark:text-white">{item.title}</h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{item.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <span key={tag} className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">#{tag}</span>
          ))}
        </div>
      </Link>
    </FloatCard>
  );
}

export function ProjectCard({ project }: { project: { title: string; summary: string; year: string; status: string; tags: string[]; href: string } }) {
  return (
    <FloatCard className="h-full">
      <a href={project.href} className="flex h-full flex-col rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-coral-300 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-coral-300">
        <div className="flex items-center justify-between text-sm text-zinc-500 dark:text-zinc-400">
          <span>{project.year}</span>
          <span className="inline-flex items-center gap-1">{project.status}<ArrowUpRight size={15} /></span>
        </div>
        <h3 className="mt-5 text-xl font-semibold text-zinc-950 dark:text-white">{project.title}</h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{project.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600 dark:bg-white/10 dark:text-zinc-300">{tag}</span>
          ))}
        </div>
      </a>
    </FloatCard>
  );
}
