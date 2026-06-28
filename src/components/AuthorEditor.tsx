"use client";
/* eslint-disable @next/next/no-img-element */

import { FileImage, FilePenLine, ImagePlus, Loader2, Send, Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type AuthorEditorProps = {
  title: string;
  kindLabel: string;
  productionRequiresToken: boolean;
};

function wordCount(text: string) {
  const chinese = text.match(/[\u4e00-\u9fa5]/g)?.length ?? 0;
  const words = text.match(/[A-Za-z0-9]+/g)?.length ?? 0;
  return chinese + words;
}

function previewBlocks(markdown: string) {
  return markdown.split(/\n{2,}/).map((block, index) => {
    const image = block.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) return { type: "image" as const, alt: image[1], src: image[2], key: `${index}-${image[2]}` };
    const heading = block.match(/^(#{1,3})\s+(.+)$/);
    if (heading) return { type: "heading" as const, level: heading[1].length, text: heading[2], key: `${index}-${heading[2]}` };
    return { type: "paragraph" as const, text: block, key: `${index}-${block.slice(0, 24)}` };
  });
}

export function AuthorEditor({ title, kindLabel, productionRequiresToken }: AuthorEditorProps) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [tags, setTags] = useState("");
  const [cover, setCover] = useState("");
  const [token, setToken] = useState("");
  const [markdown, setMarkdown] = useState(
    "## 今天想写什么\n\n这里可以直接写正文，也可以插入图片。\n\n![示例图片](https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80)"
  );
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const count = useMemo(() => wordCount(`${draftTitle}\n${summary}\n${markdown}`), [draftTitle, summary, markdown]);
  const blocks = useMemo(() => previewBlocks(markdown), [markdown]);

  async function handleMarkdownFile(file?: File) {
    if (!file) return;
    const text = await file.text();
    setMarkdown(text);
    if (!draftTitle) setDraftTitle(file.name.replace(/\.mdx?$/, ""));
  }

  async function uploadImage(file: File) {
    if (!file.type.startsWith("image/")) {
      setStatus("请选择图片文件");
      return null;
    }

    setUploading(true);
    setStatus("正在上传图片...");

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/uploads", {
      method: "POST",
      headers: token ? { "x-article-admin-token": token } : undefined,
      body: formData,
    });

    const result = await response.json().catch(() => ({}));
    setUploading(false);

    if (!response.ok || !result.url) {
      setStatus(result.error ?? "图片上传失败");
      return null;
    }

    setStatus("图片上传成功");
    return String(result.url);
  }

  function insertImageAtCursor(src: string, alt = "图片") {
    const textarea = textareaRef.current;
    const imageMarkdown = `![${alt}](${src})`;

    if (!textarea) {
      setMarkdown((current) => `${current.trimEnd()}\n\n${imageMarkdown}\n\n`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = markdown.slice(0, start);
    const after = markdown.slice(end);
    const prefix = before.length === 0 || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const suffix = after.length === 0 || after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
    const next = `${before}${prefix}${imageMarkdown}${suffix}${after}`;
    const nextCursor = before.length + prefix.length + imageMarkdown.length;

    setMarkdown(next);
    window.setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(nextCursor, nextCursor);
    }, 0);
  }

  async function handleBodyImageFile(file?: File) {
    if (!file) return;
    const url = await uploadImage(file);
    if (!url) return;

    insertImageAtCursor(url, file.name.replace(/\.[^.]+$/, "") || "图片");
    if (!cover) setCover(url);
  }

  async function handleCoverFile(file?: File) {
    if (!file) return;
    const url = await uploadImage(file);
    if (url) setCover(url);
  }

  async function publish() {
    if (!draftTitle.trim() || !markdown.trim()) {
      setStatus("标题和正文不能为空");
      return;
    }

    setSubmitting(true);
    setStatus("正在发布...");
    const response = await fetch("/api/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { "x-article-admin-token": token } : {}),
      },
      body: JSON.stringify({
        title: draftTitle,
        summary,
        body: markdown,
        tags,
        category: kindLabel,
        coverImage: cover,
      }),
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      setStatus(result.error ?? "发布失败");
      setSubmitting(false);
      return;
    }

    setStatus("发布成功，访客现在只能在公开页面阅读内容");
    setDraftTitle("");
    setSummary("");
    setTags("");
    setCover("");
    setMarkdown("## 新内容\n\n继续写下一篇。");
    setSubmitting(false);
    router.refresh();
  }

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-700 dark:text-teal-300">作者创作台</p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-950 dark:text-white">{title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 dark:border-white/10 dark:text-zinc-200">
            <Upload size={16} /> 导入 MD
            <input className="sr-only" type="file" accept=".md,.mdx,text/markdown" onChange={(event) => handleMarkdownFile(event.target.files?.[0])} />
          </label>
          <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 dark:border-white/10 dark:text-zinc-200">
            {uploading ? <Loader2 className="animate-spin" size={16} /> : <FileImage size={16} />} 插入图片
            <input className="sr-only" type="file" accept="image/*" onChange={(event) => handleBodyImageFile(event.target.files?.[0])} />
          </label>
          <button type="button" onClick={publish} disabled={submitting || uploading} className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-teal-700 disabled:opacity-60 dark:bg-white dark:text-zinc-950">
            {submitting ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} 发布
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-3">
          {productionRequiresToken ? (
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">
              作者令牌
              <input value={token} onChange={(event) => setToken(event.target.value)} placeholder="输入 ARTICLE_ADMIN_TOKEN" type="password" className="mt-2 h-11 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950" />
            </label>
          ) : null}
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">{kindLabel}标题</label>
          <input value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} placeholder={`输入${kindLabel}标题`} className="h-11 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950" />
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">摘要</label>
          <textarea value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="列表中展示的摘要，不填会自动截取正文" className="min-h-20 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950" />
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">标签</label>
          <input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="用逗号分隔，例如 Next.js, 写作" className="h-11 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950" />
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">封面图 URL</label>
          <div className="relative">
            <label className="absolute left-0 top-0 grid h-11 w-10 cursor-pointer place-items-center text-zinc-400 transition hover:text-teal-700 dark:hover:text-teal-200" aria-label="选择封面图片">
              {uploading ? <Loader2 className="animate-spin" size={17} /> : <ImagePlus size={17} />}
              <input className="sr-only" type="file" accept="image/*" onChange={(event) => handleCoverFile(event.target.files?.[0])} />
            </label>
            <input value={cover} onChange={(event) => setCover(event.target.value)} placeholder="可选，不填则列表使用正文第一张图" className="h-11 w-full rounded-md border border-zinc-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950" />
          </div>
          <div className="rounded-md bg-zinc-50 p-3 text-sm text-zinc-600 dark:bg-zinc-950/60 dark:text-zinc-300">
            当前字数：<span className="font-semibold text-zinc-950 dark:text-white">{count}</span> 字。{status && <span className="ml-2 text-teal-700 dark:text-teal-200">{status}</span>}
          </div>
        </div>

        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-200"><FilePenLine size={16} /> 图文内容</label>
          <textarea ref={textareaRef} value={markdown} onChange={(event) => setMarkdown(event.target.value)} className="min-h-[520px] w-full resize-y rounded-md border border-zinc-200 bg-white p-3 font-mono text-sm leading-6 outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950" />
        </div>

        <div className="lg:col-span-2">
          <p className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-200">预览</p>
          <div className="min-h-[420px] space-y-4 rounded-md border border-zinc-200 bg-zinc-50 p-4 text-sm leading-7 text-zinc-700 dark:border-white/10 dark:bg-zinc-950/60 dark:text-zinc-200">
            {blocks.map((block) => {
              if (block.type === "image") return <img key={block.key} src={block.src} alt={block.alt} className="max-h-96 w-full rounded-md border border-zinc-200 object-cover dark:border-white/10" />;
              if (block.type === "heading") return block.level === 1 ? <h2 key={block.key} className="text-2xl font-semibold text-zinc-950 dark:text-white">{block.text}</h2> : <h3 key={block.key} className="text-lg font-semibold text-zinc-950 dark:text-white">{block.text}</h3>;
              return <p key={block.key} className="whitespace-pre-wrap">{block.text}</p>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
