import type { Metadata } from "next";
import { BlogSidebar } from "@/components/BlogSidebar";
import { EntryList } from "@/components/EntryList";
import { getBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "博客",
  description: "阅读个人博客文章。",
};

export const dynamic = "force-dynamic";

export default function BlogPage() {
  const posts = getBlogPosts();

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">Blog</p>
        <h1 className="mt-3 text-4xl font-semibold text-zinc-950 dark:text-white">博客</h1>
        <p className="mt-4 leading-7 text-zinc-600 dark:text-zinc-300">
          这里是公开阅读区。访客只能浏览已经发布的内容，写作和发布入口不在公开页面出现。
        </p>
      </div>
      <div className="flex items-start gap-6">
        <div className="min-w-0 flex-1">
          <EntryList items={posts} kind="blog" />
        </div>
        <BlogSidebar posts={posts} />
      </div>
    </section>
  );
}
