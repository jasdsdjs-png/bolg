"use client";

import { FileUp, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ContentItem } from "@/lib/content";

type ArticleManagerProps = {
  articles: ContentItem[];
  productionRequiresToken: boolean;
};

export function ArticleManager({ articles, productionRequiresToken }: ArticleManagerProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const tokenHeader = useMemo(() => (token ? { "x-article-admin-token": token } : undefined), [token]);

  async function upload() {
    if (!file) {
      setStatus("请选择一个 .md 或 .mdx 文件");
      return;
    }

    setBusy(true);
    setStatus("正在上传...");

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/articles", {
      method: "POST",
      headers: tokenHeader,
      body: formData,
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      setStatus(result.error ?? "上传失败");
      setBusy(false);
      return;
    }

    setStatus("上传成功");
    setFile(null);
    setBusy(false);
    router.refresh();
  }

  async function removeArticle(article: ContentItem) {
    const confirmed = window.confirm(`确定删除《${article.title}》吗？这个操作会删除对应的 Markdown 文件。`);
    if (!confirmed) return;

    setBusy(true);
    setStatus("正在删除...");

    const response = await fetch("/api/articles", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...(tokenHeader ?? {}),
      },
      body: JSON.stringify({ slug: article.slug }),
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      setStatus(result.error ?? "删除失败");
      setBusy(false);
      return;
    }

    setStatus("删除成功");
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-medium text-teal-700 dark:text-teal-300">文章管理</p>
        <h1 className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-white">上传和删除 Markdown 文章</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-300">
          这个页面不会出现在公开导航和文章页中。生产环境建议设置 <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-white/10">ARTICLE_ADMIN_TOKEN</code> 后再使用。
        </p>
      </div>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        {productionRequiresToken ? (
          <label className="mb-4 block text-sm font-medium text-zinc-700 dark:text-zinc-200">
            管理令牌
            <input
              value={token}
              onChange={(event) => setToken(event.target.value)}
              className="mt-2 h-11 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950"
              placeholder="输入 ARTICLE_ADMIN_TOKEN"
              type="password"
            />
          </label>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3 rounded-md border border-dashed border-zinc-300 bg-zinc-50 px-3 text-sm text-zinc-600 transition hover:border-teal-400 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-300">
            <FileUp size={18} />
            <span className="min-w-0 truncate">{file ? file.name : "选择 .md 或 .mdx 文件"}</span>
            <input
              className="sr-only"
              type="file"
              accept=".md,.mdx,text/markdown"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>
          <button
            type="button"
            onClick={upload}
            disabled={busy}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-teal-700 disabled:opacity-60 dark:bg-white dark:text-zinc-950"
          >
            {busy ? <Loader2 className="animate-spin" size={16} /> : <FileUp size={16} />}
            上传文章
          </button>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-zinc-200 px-4 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 dark:border-white/10 dark:text-zinc-200"
          >
            <RefreshCw size={16} />
            刷新
          </button>
        </div>
        {status ? <p className="mt-3 text-sm text-teal-700 dark:text-teal-200">{status}</p> : null}
      </section>

      <section className="mt-8 rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <div className="border-b border-zinc-200 px-5 py-4 dark:border-white/10">
          <h2 className="font-semibold text-zinc-950 dark:text-white">已有文章</h2>
        </div>
        <div className="divide-y divide-zinc-200 dark:divide-white/10">
          {articles.length > 0 ? (
            articles.map((article) => (
              <div key={article.slug} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-zinc-950 dark:text-white">{article.title}</p>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{article.slug}.md / .mdx</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeArticle(article)}
                  disabled={busy}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-red-200 px-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-60 dark:border-red-400/30 dark:text-red-200 dark:hover:bg-red-400/10"
                >
                  <Trash2 size={16} />
                  删除
                </button>
              </div>
            ))
          ) : (
            <p className="px-5 py-8 text-sm text-zinc-500 dark:text-zinc-400">还没有文章。</p>
          )}
        </div>
      </section>
    </div>
  );
}
