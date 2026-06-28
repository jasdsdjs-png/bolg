import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, FileText, Info, Search } from "lucide-react";
import { Mdx } from "@/components/Mdx";
import { getContent, type ContentItem, type TocHeading } from "@/lib/content";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "文章",
  description: "按目录阅读长期整理的文章。",
};

type ArticlesPageProps = {
  searchParams: Promise<{
    article?: string | string[];
    q?: string | string[];
  }>;
};

const intro = {
  title: "简介",
  summary: "这里是文章区。左侧目录会展示你上传到文章内容目录中的 Markdown 文件，点开后会继续展开该文件自身的目录，正文显示在右侧。",
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function articleHref(slug: string, query: string) {
  const params = new URLSearchParams({ article: slug });
  if (query) params.set("q", query);
  return `/articles?${params.toString()}`;
}

function introHref(query: string) {
  if (!query) return "/articles";
  return `/articles?q=${encodeURIComponent(query)}`;
}

function matchesQuery(article: ContentItem, query: string) {
  const target = [
    article.title,
    article.summary,
    article.category,
    article.tags.join(" "),
    article.headings.map((heading) => heading.text).join(" "),
  ]
    .join(" ")
    .toLowerCase();

  return target.includes(query.toLowerCase());
}

function stripDuplicateTitleHeading(article: ContentItem) {
  const lines = article.body.split(/\r?\n/);
  const firstContentIndex = lines.findIndex((line) => line.trim().length > 0);
  if (firstContentIndex === -1) return article.body;

  const firstHeading = lines[firstContentIndex].match(/^#\s+(.+)$/);
  if (!firstHeading) return article.body;

  const headingText = firstHeading[1].replace(/[#*_`]/g, "").trim();
  if (headingText !== article.title.trim()) return article.body;

  return [...lines.slice(0, firstContentIndex), ...lines.slice(firstContentIndex + 1)].join("\n").trimStart();
}

function HeadingLinks({ headings }: { headings: TocHeading[] }) {
  if (!headings.length) return null;

  const groups = headings.reduce<Array<TocHeading & { children: TocHeading[] }>>((items, heading) => {
    if (heading.level === 2 || items.length === 0) {
      items.push({ ...heading, children: [] });
      return items;
    }

    items[items.length - 1].children.push(heading);
    return items;
  }, []);

  return (
    <div className="mt-1 space-y-1 border-l border-zinc-200 pl-4 dark:border-white/10">
      {groups.map((heading) => {
        if (heading.children.length === 0) {
          return (
            <a
              key={`${heading.id}-${heading.text}`}
              href={`#${heading.id}`}
              className={`block rounded px-2 py-1 text-xs leading-5 text-zinc-500 transition hover:bg-zinc-50 hover:text-teal-700 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-teal-200 ${
                heading.level === 3 ? "ml-3" : ""
              }`}
            >
              {heading.text}
            </a>
          );
        }

        return (
          <details key={`${heading.id}-${heading.text}`} className="group/heading">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded px-2 py-1 text-xs leading-5 text-zinc-600 transition hover:bg-zinc-50 hover:text-teal-700 dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-teal-200 [&::-webkit-details-marker]:hidden">
              <a href={`#${heading.id}`} className="min-w-0 flex-1 truncate">
                {heading.text}
              </a>
              <span className="text-zinc-400 transition group-open/heading:rotate-90">›</span>
            </summary>
            <div className="mt-1 space-y-1 pl-3">
              {heading.children.map((child) => (
                <a
                  key={`${child.id}-${child.text}`}
                  href={`#${child.id}`}
                  className="block rounded px-2 py-1 text-xs leading-5 text-zinc-500 transition hover:bg-zinc-50 hover:text-teal-700 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-teal-200"
                >
                  {child.text}
                </a>
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}

function ArticleDirectory({
  articles,
  query,
  selectedSlug,
}: {
  articles: ContentItem[];
  query: string;
  selectedSlug?: string;
}) {
  const showingIntro = !selectedSlug;

  return (
    <nav className="space-y-2 text-sm" aria-label="文章目录">
      <Link
        href={introHref(query)}
        className={`flex items-center gap-2 rounded-md px-3 py-2 font-medium transition ${
          showingIntro
            ? "bg-teal-50 text-teal-700 dark:bg-teal-400/10 dark:text-teal-200"
            : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
        }`}
      >
        <Info size={15} />
        简介
      </Link>

      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-3 py-2 font-medium text-zinc-950 transition hover:bg-zinc-50 dark:text-white dark:hover:bg-white/5 [&::-webkit-details-marker]:hidden">
          <BookOpen size={15} />
          <span className="min-w-0 flex-1">文章目录</span>
          <span className="text-xs text-zinc-400 transition group-open:rotate-90">›</span>
        </summary>
        <div className="mt-1 space-y-1 pl-3">
          {articles.map((article) => {
            const selected = article.slug === selectedSlug;

            if (selected && article.headings.length > 0) {
              return (
                <details key={article.slug} className="group/article">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md bg-teal-50 px-3 py-2 font-medium text-teal-700 transition hover:bg-teal-50 dark:bg-teal-400/10 dark:text-teal-200 [&::-webkit-details-marker]:hidden">
                    <FileText size={15} />
                    <Link href={articleHref(article.slug, query)} className="min-w-0 flex-1 truncate">
                      {article.title}
                    </Link>
                    <span className="text-xs text-teal-500 transition group-open/article:rotate-90 dark:text-teal-200/70">&rsaquo;</span>
                  </summary>
                  <HeadingLinks headings={article.headings} />
                </details>
              );
            }

            return (
              <div key={article.slug}>
                <Link
                  href={articleHref(article.slug, query)}
                  className={`flex items-center gap-2 rounded-md px-3 py-2 font-medium transition ${
                    selected
                      ? "bg-teal-50 text-teal-700 dark:bg-teal-400/10 dark:text-teal-200"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/5 dark:hover:text-white"
                  }`}
                >
                  <FileText size={15} />
                  <span className="min-w-0 truncate">{article.title}</span>
                </Link>
                {false ? (
                  <details className="group/ml mt-1">
                    <summary className="ml-6 flex cursor-pointer list-none items-center gap-2 rounded px-2 py-1 text-xs font-medium text-zinc-500 transition hover:bg-zinc-50 hover:text-teal-700 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-teal-200 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1">本文目录</span>
                      <span className="text-xs text-zinc-400 transition group-open/ml:rotate-90">›</span>
                    </summary>
                    <HeadingLinks headings={article.headings} />
                  </details>
                ) : null}
              </div>
            );
          })}
        </div>
      </details>
    </nav>
  );
}

function SearchBox({ query }: { query: string }) {
  return (
    <form className="relative" action="/articles">
      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
      <input
        className="h-11 w-full rounded-md border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-100 dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:focus:ring-teal-400/10"
        defaultValue={query}
        name="q"
        placeholder="搜索文章"
        type="search"
      />
    </form>
  );
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const params = await searchParams;
  const query = firstParam(params.q)?.trim() ?? "";
  const requestedSlug = firstParam(params.article);
  const allArticles = getContent("article");
  const visibleArticles = query ? allArticles.filter((article) => matchesQuery(article, query)) : allArticles;
  const selectedArticle = requestedSlug ? allArticles.find((article) => article.slug === requestedSlug) : undefined;
  const selectedArticleBody = selectedArticle ? stripDuplicateTitleHeading(selectedArticle) : "";

  return (
    <div className="border-t border-zinc-200/70 bg-[#fdfdfb] dark:border-white/10 dark:bg-[#090b10]">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="border-b border-zinc-200 bg-white/80 lg:min-h-[calc(100vh-4rem)] lg:border-b-0 lg:border-r dark:border-white/10 dark:bg-white/[0.03]">
          <div className="sticky top-16 px-4 py-5 sm:px-6 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto">
            <SearchBox query={query} />
            <div className="mt-5">
              <ArticleDirectory articles={visibleArticles} query={query} selectedSlug={selectedArticle?.slug} />
            </div>
            {query && visibleArticles.length === 0 ? (
              <p className="mt-4 rounded-md border border-dashed border-zinc-200 px-3 py-3 text-sm text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                没有找到匹配的文章。
              </p>
            ) : null}
          </div>
        </aside>

        <main className="min-w-0 px-4 py-10 sm:px-8 lg:px-12">
          {selectedArticle ? (
            <article className="mx-auto max-w-3xl">
              <h1 className="text-4xl font-semibold leading-tight text-zinc-950 sm:text-5xl dark:text-white">
                {selectedArticle.title}
              </h1>
              {selectedArticle.summary ? (
                <p className="mt-5 text-lg leading-8 text-zinc-600 dark:text-zinc-300">{selectedArticle.summary}</p>
              ) : null}
              <div className="mt-5 flex flex-wrap gap-3 text-sm text-zinc-500 dark:text-zinc-400">
                <span>{formatDate(selectedArticle.date)}</span>
                <span>{selectedArticle.wordCount} 字</span>
                <span>{selectedArticle.readingTime}</span>
              </div>
              <div className="mt-10 prose prose-zinc max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-headings:font-semibold prose-p:leading-8 prose-li:leading-8">
                <Mdx source={selectedArticleBody} format="markdown" />
              </div>
            </article>
          ) : (
            <section className="mx-auto max-w-3xl">
              <p className="text-sm font-medium uppercase text-teal-700 dark:text-teal-300">Articles</p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight text-zinc-950 sm:text-5xl dark:text-white">
                {intro.title}
              </h1>
              <p className="mt-5 text-lg leading-8 text-zinc-600 dark:text-zinc-300">{intro.summary}</p>
              <div className="mt-10 rounded-lg border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="font-semibold text-zinc-950 dark:text-white">内容来源</p>
                <p className="mt-3 leading-7 text-zinc-600 dark:text-zinc-300">
                  将 `.md` 或 `.mdx` 文件放入 <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm dark:bg-white/10">src/content/article</code>，
                  文件的 frontmatter 标题会出现在左侧文章目录中，正文里的二级和三级标题会在选中文章后展开成目录。
                </p>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
