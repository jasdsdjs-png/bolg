import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Eye,
  FileText,
  MapPin,
  PenLine,
  Sparkles,
  Tag,
} from "lucide-react";
import { getBlogPosts } from "@/lib/blog";
import { getContent, type ContentItem } from "@/lib/content";
import { formatDate, formatNumber } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "首页",
  description: "动态壁纸轮播展示、最新博客和文章入口。",
};

export const dynamic = "force-dynamic";

const heroSlides = [
  {
    src: "/wallpapers/wallpaper-3.mp4",
    label: "动态壁纸一",
  },
  {
    src: "/wallpapers/wallpaper-2.mp4",
    label: "动态壁纸二",
  },
  {
    src: "/wallpapers/wallpaper-4.mp4",
    label: "动态壁纸三",
  },
  {
    src: "/wallpapers/wallpaper-1.mp4",
    label: "动态壁纸四",
  },
];

function entryHref(item: ContentItem) {
  return item.kind === "article" ? `/articles?article=${encodeURIComponent(item.slug)}` : `/blog/${item.slug}`;
}

function EntryCard({ item }: { item: ContentItem }) {
  const Icon = item.kind === "article" ? FileText : PenLine;

  return (
    <Link
      href={entryHref(item)}
      className="group flex min-h-64 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg hover:shadow-zinc-200/60 max-sm:flex-col dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-teal-400 dark:hover:shadow-black/20"
    >
      <div className="relative m-3 h-60 w-64 shrink-0 overflow-hidden rounded-xl bg-zinc-100 max-sm:h-64 max-sm:w-[calc(100%-1.5rem)] dark:bg-zinc-900">
        <div
          className="absolute inset-0 bg-cover bg-center transition duration-500 ease-out group-hover:scale-105"
          style={{
            backgroundImage: item.displayImage
              ? `linear-gradient(rgba(9,11,16,0.05), rgba(9,11,16,0.2)), url(${item.displayImage})`
              : "linear-gradient(135deg, rgba(20,184,166,0.24), rgba(251,146,60,0.22))",
          }}
        />
        <span className="absolute left-3 top-3 grid size-9 place-items-center rounded-md bg-white/90 text-zinc-950 shadow-sm backdrop-blur dark:bg-zinc-950/80 dark:text-white">
          <Icon size={17} />
        </span>
      </div>
      <div className="min-w-0 flex-1 p-7">
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="rounded-full bg-teal-50 px-2.5 py-1 font-medium text-teal-700 dark:bg-teal-400/10 dark:text-teal-200">
            {item.kind === "article" ? "文章" : "博客"}
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays size={13} />
            {formatDate(item.date)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye size={13} />
            {formatNumber(item.views)}
          </span>
        </div>
        <h3 className="mt-4 line-clamp-2 text-xl font-semibold leading-snug text-zinc-950 transition group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-200">
          {item.title}
        </h3>
        <p className="mt-4 line-clamp-4 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
          {item.summary || "这篇内容还没有摘要，点进去看看正文。"}
        </p>
        <div className="mt-6 flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-200">
          阅读
          <ArrowRight className="transition group-hover:translate-x-0.5" size={15} />
        </div>
      </div>
    </Link>
  );
}

function EmptyCard({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-8 text-sm leading-6 text-zinc-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
      还没有可展示的{label}，发布后会出现在这里。
    </div>
  );
}

function ContentRow({
  eyebrow,
  title,
  href,
  items,
  emptyLabel,
  tone = "teal",
}: {
  eyebrow: string;
  title: string;
  href: string;
  items: ContentItem[];
  emptyLabel: string;
  tone?: "teal" | "coral";
}) {
  const eyebrowColor = tone === "coral" ? "text-coral-700 dark:text-coral-300" : "text-teal-700 dark:text-teal-300";

  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className={`text-sm font-medium uppercase tracking-[0.18em] ${eyebrowColor}`}>{eyebrow}</p>
          <h2 className="mt-2 text-2xl font-semibold text-zinc-950 dark:text-white">{title}</h2>
        </div>
        <Link href={href} className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-800 dark:text-teal-200">
          全部
          <ArrowRight size={15} />
        </Link>
      </div>
      <div className="space-y-4">
        {items.length > 0 ? items.map((item) => <EntryCard key={`${item.kind}-${item.slug}`} item={item} />) : <EmptyCard label={emptyLabel} />}
      </div>
    </section>
  );
}

function AuthorCard({
  blogCount,
  articleCount,
  tagCount,
}: {
  blogCount: number;
  articleCount: number;
  tagCount: number;
}) {
  const stats = [
    { label: "文章", value: articleCount },
    { label: "博客", value: blogCount },
    { label: "标签", value: tagCount },
  ];

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center gap-4 lg:block">
        <Image
          src="/avatar.jpg"
          alt="Cazen 的头像"
          width={128}
          height={128}
          className="size-28 shrink-0 rounded-full border border-white object-cover shadow-md ring-1 ring-zinc-200 dark:border-zinc-900 dark:ring-white/10 lg:mx-auto lg:size-36"
        />
        <div className="min-w-0 lg:mt-5 lg:text-center">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">Author</p>
          <h2 className="mt-2 text-2xl font-semibold text-zinc-950 dark:text-white">Cazen</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">心诚，则路稳</p>
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-zinc-100 bg-zinc-50/70 px-4 py-4 dark:border-white/10 dark:bg-white/[0.03]">
        <p className="flex items-center justify-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          <MapPin size={15} />
          湖北黄冈
        </p>
        <div className="mt-4 grid grid-cols-3 divide-x divide-zinc-200 dark:divide-white/10">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <strong className="block font-serif text-2xl font-semibold text-zinc-950 dark:text-white">{formatNumber(stat.value)}</strong>
              <span className="mt-1 block text-xs text-zinc-500 dark:text-zinc-400">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {site.socials.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-label={item.label}
              title={item.tooltip}
              className="grid h-11 place-items-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-teal-400 dark:hover:bg-teal-400/10 dark:hover:text-teal-200"
            >
              <Icon size={18} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function AnnouncementCard() {
  const announcement =
    "欢迎来到 Cazen 的个人博客，这里会不定期更新写作、项目和生活里的小记录。愿每一次停留，都能遇见一点有用的思考和一点安静的光。";

  return (
    <section className="group relative rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-coral-300 hover:shadow-lg hover:shadow-coral-100/70 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-coral-300 dark:hover:shadow-black/20">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-md bg-coral-50 text-coral-700 dark:bg-coral-400/10 dark:text-coral-200">
          <Sparkles size={16} />
        </span>
        <h2 className="font-semibold text-zinc-950 dark:text-white">公告栏</h2>
      </div>
      <p className="line-clamp-3 text-sm leading-7 text-zinc-600 dark:text-zinc-300">{announcement}</p>

      <div className="pointer-events-none fixed left-1/2 top-1/2 z-50 hidden w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-coral-200 bg-white p-6 text-left shadow-2xl shadow-zinc-950/20 group-hover:block dark:border-coral-300/40 dark:bg-zinc-950">
        <div className="mb-3 flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-md bg-coral-50 text-coral-700 dark:bg-coral-400/10 dark:text-coral-200">
            <Sparkles size={16} />
          </span>
          <h3 className="font-semibold text-zinc-950 dark:text-white">公告栏</h3>
        </div>
        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-300">{announcement}</p>
      </div>
    </section>
  );
}

function LeftSidebar({
  blogCount,
  articleCount,
  tagCount,
}: {
  blogCount: number;
  articleCount: number;
  tagCount: number;
}) {
  return (
    <aside className="self-start space-y-4 lg:sticky lg:top-24">
      <AuthorCard blogCount={blogCount} articleCount={articleCount} tagCount={tagCount} />
      <AnnouncementCard />
    </aside>
  );
}

function InfoSidebar({
  posts,
  articles,
  tags,
}: {
  posts: ContentItem[];
  articles: ContentItem[];
  tags: string[];
}) {
  const items = [...posts, ...articles].sort((a, b) => Number(new Date(b.date)) - Number(new Date(a.date)));
  const totalWords = items.reduce((sum, item) => sum + item.wordCount, 0);
  const latestDate = items[0]?.date;
  const today = new Date();
  const calendarYear = today.getFullYear();
  const calendarMonth = today.getMonth();
  const firstWeekday = new Date(calendarYear, calendarMonth, 1).getDay();
  const leadingBlanks = (firstWeekday + 6) % 7;
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const calendarCells = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const paddedCalendarCells = [
    ...calendarCells,
    ...Array.from({ length: (7 - (calendarCells.length % 7)) % 7 }, () => null),
  ];
  const stats = [
    { label: "文章数", value: formatNumber(articles.length) },
    { label: "博客数", value: formatNumber(posts.length) },
    { label: "标签数", value: formatNumber(tags.length) },
    { label: "总字数", value: formatNumber(totalWords) },
    { label: "最近更新", value: latestDate ? formatDate(latestDate) : "暂无" },
  ];

  return (
    <aside className="self-start space-y-4 lg:sticky lg:top-24">
      <div className="flex min-h-[260px] flex-col rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <div className="mb-4 flex items-center gap-2">
          <Eye size={15} className="text-zinc-700 dark:text-zinc-200" />
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">站点统计</h2>
        </div>
        <div className="flex flex-1 flex-col justify-center space-y-3 text-sm">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center justify-between gap-4">
              <span className="shrink-0 text-zinc-500 dark:text-zinc-400">{stat.label}</span>
              <strong className="min-w-0 text-right font-serif font-medium text-zinc-700 dark:text-zinc-200">{stat.value}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="flex min-h-[260px] flex-col rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <div className="mb-4 flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-md bg-teal-50 text-teal-700 dark:bg-teal-400/10 dark:text-teal-200">
            <Tag size={16} />
          </span>
          <h2 className="font-semibold text-zinc-950 dark:text-white">标签</h2>
        </div>
        {tags.length > 0 ? (
          <div className="flex flex-1 content-center flex-wrap gap-2">
            {tags.slice(0, 18).map((tag) => (
              <Link
                key={tag}
                href={`/articles?q=${encodeURIComponent(tag)}`}
                className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-600 transition hover:border-teal-300 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-teal-400 dark:hover:text-teal-200"
              >
                #{tag}
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm leading-6 text-zinc-500 dark:text-zinc-400">还没有标签。</p>
        )}
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarDays size={16} className="text-zinc-700 dark:text-zinc-200" />
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">日历</h2>
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {calendarYear}年{calendarMonth + 1}月
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
          {["一", "二", "三", "四", "五", "六", "日"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">
          {paddedCalendarCells.map((day, index) => (
            <span
              key={`${day ?? "blank"}-${index}`}
              className={
                day === today.getDate()
                  ? "grid aspect-square place-items-center rounded-md bg-teal-600 font-medium text-white shadow-sm dark:bg-teal-400 dark:text-zinc-950"
                  : "grid aspect-square place-items-center rounded-md text-zinc-600 dark:text-zinc-300"
              }
            >
              {day}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default function Home() {
  const latestBlogs = getBlogPosts();
  const latestArticles = getContent("article");
  const allTags = Array.from(new Set([...latestBlogs, ...latestArticles].flatMap((item) => item.tags)));

  return (
    <div className="home-with-hero-nav">
      <section className="relative isolate h-[58svh] min-h-[500px] max-h-[720px] overflow-hidden bg-zinc-950 pt-16 text-white">
        <div className="absolute inset-0">
          {heroSlides.map((slide, index) => (
            <video
              key={slide.src}
              aria-label={slide.label}
              className="home-cover-slide absolute inset-0 h-full w-full object-cover"
              style={{
                animationDelay: `${index * 4 - 1}s`,
              }}
              autoPlay
              loop
              muted
              playsInline
              preload={index === 0 ? "auto" : "metadata"}
            >
              <source src={slide.src} type="video/mp4" />
            </video>
          ))}
        </div>

        <div className="absolute inset-0 bg-zinc-950/32" />
        <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-zinc-950/72 via-zinc-950/32 to-transparent" />
        <div className="absolute inset-x-0 bottom-[-1px] z-10 h-24 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.16),transparent_68%)] opacity-70" />

        <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col items-center justify-center px-4 pb-24 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-semibold leading-tight text-white drop-shadow-2xl sm:text-5xl lg:text-6xl">
            {site.name}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/86 drop-shadow sm:text-xl sm:leading-9">
            我们终其一生都在逃避童年，
            <br />
            却总在深夜被它追上。
          </p>
        </div>

        <div className="absolute inset-x-0 bottom-16 z-30 px-4 text-center sm:bottom-20">
          <p className="mx-auto max-w-4xl text-base leading-8 text-white/88 drop-shadow-lg sm:text-lg">
            这里记录写作、项目和思考脉络，也把日常里发光的瞬间慢慢收起来。
          </p>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-[-1px] z-20 text-[#f8faf7] dark:text-[#090b10]" aria-hidden="true">
          <svg className="h-20 w-full sm:h-24" viewBox="0 24 150 28" preserveAspectRatio="none">
            <defs>
              <path id="home-gentle-wave" d="M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18v48h-352z" />
            </defs>
            <g className="home-cover-waves">
              <use href="#home-gentle-wave" x="48" y="0" />
              <use href="#home-gentle-wave" x="48" y="3" />
              <use href="#home-gentle-wave" x="48" y="5" />
              <use href="#home-gentle-wave" x="48" y="7" />
            </g>
          </svg>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1700px] gap-4 px-4 py-10 sm:px-6 lg:grid-cols-[300px_minmax(0,1fr)_300px] lg:px-5 xl:px-3 2xl:px-2">
        <LeftSidebar blogCount={latestBlogs.length} articleCount={latestArticles.length} tagCount={allTags.length} />

        <main className="min-w-0 space-y-10">
          <ContentRow eyebrow="Blog" title="最新博客" href="/blog" items={latestBlogs.slice(0, 3)} emptyLabel="博客" />
          <ContentRow eyebrow="Articles" title="最新文章" href="/articles" items={latestArticles.slice(0, 3)} emptyLabel="文章" tone="coral" />
        </main>

        <InfoSidebar posts={latestBlogs} articles={latestArticles} tags={allTags} />
      </section>

      <section className="border-t border-zinc-200/70 bg-white/50 px-4 py-8 text-center dark:border-white/10 dark:bg-white/[0.02]">
        <Link
          href="/archive"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:text-teal-200"
        >
          <BookOpen size={16} />
          查看全部归档
          <ArrowRight size={15} />
          <Sparkles size={14} />
        </Link>
      </section>
    </div>
  );
}
