/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListTree } from "lucide-react";
import { BlogStats } from "@/components/BlogStats";
import { EntryComments } from "@/components/EntryComments";
import { Mdx } from "@/components/Mdx";
import { getBlogPost, getBlogPosts } from "@/lib/blog";
import { getContent, type TocHeading } from "@/lib/content";
import { formatDate, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getContent("blog").map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(decodeURIComponent(slug));
  if (!post) return {};
  return { title: post.title, description: post.summary };
}

function TocList({ headings }: { headings: TocHeading[] }) {
  if (!headings.length) {
    return <p className="text-sm leading-6 text-zinc-500 dark:text-zinc-400">这篇内容比较短，暂时没有二级目录。</p>;
  }

  return (
    <nav className="space-y-2 text-sm">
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
  );
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPost(decodeURIComponent(slug));
  if (!post) notFound();

  const related = getBlogPosts().filter((item) => item.slug !== post.slug).slice(0, 3);
  const dateLabel = formatDate(post.date);

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-8">
      <article className="mx-auto w-full max-w-3xl">
        <div className="mb-10 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded bg-zinc-100 px-2 py-1 text-xs text-zinc-500 dark:bg-white/10 dark:text-zinc-300">#{tag}</span>
            ))}
          </div>
          <h1 className="mt-6 font-serif text-4xl font-bold leading-tight text-zinc-950 sm:text-5xl dark:text-white">{post.title}</h1>
          {post.summary ? <p className="mt-5 text-lg leading-8 text-zinc-600 dark:text-zinc-300">{post.summary}</p> : null}
          <BlogStats
            slug={post.slug}
            dateLabel={dateLabel}
            initialViews={post.views}
            initialLikes={post.likes}
            initialComments={post.comments}
            wordCount={post.wordCount}
          />
        </div>

        <div className="prose prose-zinc max-w-none rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:prose-invert prose-headings:font-semibold prose-p:leading-8 prose-li:leading-8 dark:border-white/10 dark:bg-white/[0.04]">
          <Mdx source={post.body} format="markdown" />
        </div>

        <EntryComments storageKey={`blog:${post.slug}`} slug={post.slug} />
      </article>

      <aside className="hidden lg:block">
        <div className="sticky top-24 space-y-4">
          <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            {post.displayImage ? <img src={post.displayImage} alt={`${post.title} 封面`} className="h-36 w-full object-cover" /> : null}
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">Now Reading</p>
              <h2 className="mt-2 line-clamp-2 font-semibold text-zinc-950 dark:text-white">{post.title}</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                <span>{post.readingTime}</span>
                <span>{formatNumber(post.wordCount)} 字</span>
                <span>{dateLabel}</span>
                <span>{post.category}</span>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white"><ListTree size={15} />目录</h2>
            <TocList headings={post.headings} />
          </section>

          <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <h2 className="mb-3 text-sm font-semibold text-zinc-950 dark:text-white">相关文章</h2>
            {related.length > 0 ? (
              <div className="grid gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                {related.map((item) => (
                  <Link key={item.slug} href={`/blog/${item.slug}`} className="rounded-md px-3 py-2 transition hover:bg-zinc-50 dark:hover:bg-white/10">
                    {item.title}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-6 text-zinc-500 dark:text-zinc-400">还没有其它博客，继续写几篇这里就会热闹起来。</p>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
