"use client";

import Link from "next/link";
import { ExternalLink, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthorEditor } from "@/components/AuthorEditor";
import type { ContentItem } from "@/lib/content";

type BlogPostManagerProps = {
  posts: ContentItem[];
  productionRequiresToken: boolean;
};

export function BlogPostManager({ posts, productionRequiresToken }: BlogPostManagerProps) {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("");
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const tokenHeader = useMemo(() => (token ? { "x-article-admin-token": token } : undefined), [token]);

  async function removePost(post: ContentItem) {
    const confirmed = window.confirm(`确定删除《${post.title}》吗？这个操作不能撤销。`);
    if (!confirmed) return;

    setBusySlug(post.slug);
    setStatus("正在删除...");

    const response = await fetch("/api/posts", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...(tokenHeader ?? {}),
      },
      body: JSON.stringify({ slug: post.slug }),
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      setStatus(result.error ?? "删除失败");
      setBusySlug(null);
      return;
    }

    setStatus("删除成功");
    setBusySlug(null);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <AuthorEditor title="写一篇博客" kindLabel="博客" productionRequiresToken={productionRequiresToken} />

      <section className="rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
          <div>
            <p className="text-sm font-medium text-teal-700 dark:text-teal-300">博客管理</p>
            <h2 className="mt-1 font-semibold text-zinc-950 dark:text-white">已有博客</h2>
          </div>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 dark:border-white/10 dark:text-zinc-200"
          >
            <RefreshCw size={16} />刷新
          </button>
        </div>

        <div className="px-5 py-4">
          {productionRequiresToken ? (
            <label className="mb-4 block text-sm font-medium text-zinc-700 dark:text-zinc-200">
              删除用作者令牌
              <input
                value={token}
                onChange={(event) => setToken(event.target.value)}
                className="mt-2 h-11 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950"
                placeholder="输入 ARTICLE_ADMIN_TOKEN"
                type="password"
              />
            </label>
          ) : null}

          {status ? <p className="mb-3 text-sm text-teal-700 dark:text-teal-200">{status}</p> : null}

          <div className="divide-y divide-zinc-200 dark:divide-white/10">
            {posts.length > 0 ? (
              posts.map((post) => (
                <div key={post.slug} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-950 dark:text-white">{post.title}</p>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{post.slug}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/blog/${post.slug}`} className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 dark:border-white/10 dark:text-zinc-200">
                      <ExternalLink size={16} />查看
                    </Link>
                    <button
                      type="button"
                      onClick={() => removePost(post)}
                      disabled={Boolean(busySlug)}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-red-200 px-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-60 dark:border-red-400/30 dark:text-red-200 dark:hover:bg-red-400/10"
                    >
                      {busySlug === post.slug ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                      删除
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-8 text-sm text-zinc-500 dark:text-zinc-400">还没有博客。发布后会显示在这里。</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
