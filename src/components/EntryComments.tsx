"use client";
/* eslint-disable @next/next/no-img-element */

import { Heart, ImagePlus, MessageCircle, Send, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { syncBlogCommentCount, updateBlogMetric } from "@/components/BlogStats";

type Comment = {
  id: string;
  name: string;
  text: string;
  date: string;
  image?: string;
  likes: number;
  liked: boolean;
  replies: Reply[];
};

type Reply = {
  id: string;
  name: string;
  text: string;
  date: string;
};

function readComments(storageKey: string): Comment[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(`${storageKey}:comments`);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.map((comment) => ({
      ...comment,
      likes: Number(comment.likes ?? 0),
      liked: Boolean(comment.liked),
      replies: Array.isArray(comment.replies) ? comment.replies : [],
    }));
  } catch {
    return [];
  }
}

function readLiked(storageKey: string) {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(`${storageKey}:liked`) === "1";
}

function generateGuestName() {
  return `网友${Math.floor(1000 + Math.random() * 9000)}`;
}

export function EntryComments({ storageKey, slug }: { storageKey: string; slug: string }) {
  const [liked, setLiked] = useState(() => readLiked(storageKey));
  const [comments, setComments] = useState<Comment[]>(() => readComments(storageKey));
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [liking, setLiking] = useState(false);

  useEffect(() => {
    syncBlogCommentCount(slug, comments.length);
  }, [comments.length, slug]);

  async function toggleLike() {
    if (liking) return;

    const nextLiked = !liked;
    setLiked(nextLiked);
    setLiking(true);
    if (nextLiked) {
      localStorage.setItem(`${storageKey}:liked`, "1");
    } else {
      localStorage.removeItem(`${storageKey}:liked`);
    }

    const metrics = await updateBlogMetric(slug, nextLiked ? "like" : "unlike");
    if (!metrics) {
      setLiked(!nextLiked);
      if (nextLiked) {
        localStorage.removeItem(`${storageKey}:liked`);
      } else {
        localStorage.setItem(`${storageKey}:liked`, "1");
      }
    }
    setLiking(false);
  }

  function persist(next: Comment[]) {
    setComments(next);
    localStorage.setItem(`${storageKey}:comments`, JSON.stringify(next));
  }

  async function handleImageFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

    setImage(dataUrl);
  }

  async function submit() {
    if (!text.trim() && !image.trim()) return;
    const next = [
      {
        id: crypto.randomUUID(),
        name: name.trim() || generateGuestName(),
        text: text.trim(),
        image: image.trim() || undefined,
        date: new Date().toISOString(),
        likes: 0,
        liked: false,
        replies: [],
      },
      ...comments,
    ];

    persist(next);
    setText("");
    setImage("");
    await updateBlogMetric(slug, "comment", { broadcast: false });
  }

  async function deleteComment(id: string) {
    const next = comments.filter((comment) => comment.id !== id);

    persist(next);
    await updateBlogMetric(slug, "uncomment", { broadcast: false });
  }

  function toggleCommentLike(id: string) {
    persist(
      comments.map((comment) => {
        if (comment.id !== id) return comment;
        const nextLiked = !comment.liked;
        return {
          ...comment,
          liked: nextLiked,
          likes: Math.max(0, comment.likes + (nextLiked ? 1 : -1)),
        };
      })
    );
  }

  function submitReply(id: string) {
    const body = replyText[id]?.trim();
    if (!body) return;

    persist(
      comments.map((comment) =>
        comment.id === id
          ? {
              ...comment,
              replies: [
                ...comment.replies,
                {
                  id: crypto.randomUUID(),
                  name: name.trim() || generateGuestName(),
                  text: body,
                  date: new Date().toISOString(),
                },
              ],
            }
          : comment
      )
    );
    setReplyText({ ...replyText, [id]: "" });
  }

  function deleteReply(commentId: string, replyId: string) {
    persist(
      comments.map((comment) =>
        comment.id === commentId
          ? { ...comment, replies: comment.replies.filter((reply) => reply.id !== replyId) }
          : comment
      )
    );
  }

  return (
    <section className="mt-12 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-zinc-950 dark:text-white">评论与互动</h2>
        <button
          type="button"
          onClick={toggleLike}
          disabled={liking}
          aria-pressed={liked}
          className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm transition disabled:opacity-70 ${
            liked
              ? "bg-coral-50 text-coral-700 dark:bg-coral-300/15 dark:text-coral-200"
              : "border border-zinc-200 text-zinc-600 dark:border-white/10 dark:text-zinc-300"
          }`}
        >
          <Heart size={16} fill={liked ? "currentColor" : "none"} /> {liked ? "已点赞" : "点赞"}
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[180px_1fr_auto]">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="昵称（不填则自动生成如 网友1234）"
          className="h-11 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none placeholder:text-zinc-400 focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950 dark:placeholder:text-zinc-500"
        />
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="写一条评论"
          className="h-11 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950"
        />
        <button
          type="button"
          onClick={submit}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-zinc-950"
        >
          <Send size={16} />发送
        </button>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
        <input
          value={image}
          onChange={(event) => setImage(event.target.value)}
          placeholder="图片 URL，可选"
          className="h-10 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950"
        />
        <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 dark:border-white/10 dark:text-zinc-200">
          <ImagePlus size={16} />上传图片
          <input className="sr-only" type="file" accept="image/*" onChange={(event) => handleImageFile(event.target.files?.[0])} />
        </label>
      </div>

      {image ? (
        <div className="mt-3 flex items-start gap-3">
          <img src={image} alt="评论图片预览" className="max-h-48 w-full max-w-sm rounded-md border border-zinc-200 object-cover dark:border-white/10" />
          <button
            type="button"
            onClick={() => setImage("")}
            aria-label="移除图片"
            className="grid size-9 shrink-0 place-items-center rounded-md border border-zinc-200 text-zinc-500 transition hover:border-zinc-950 hover:text-zinc-950 dark:border-white/10 dark:text-zinc-300 dark:hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      ) : null}

      <div className="mt-5 space-y-3">
        {comments.length === 0 && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            <MessageCircle className="mr-1 inline" size={15} />
            暂无评论，先留下一句吧。
          </p>
        )}
        {comments.map((comment) => (
          <div key={comment.id} className="rounded-md bg-zinc-50 p-3 dark:bg-zinc-950/50">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-zinc-950 dark:text-white">{comment.name}</p>
              <button
                type="button"
                onClick={() => deleteComment(comment.id)}
                aria-label="删除评论"
                className="grid size-8 shrink-0 place-items-center rounded-md text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <Trash2 size={15} />
              </button>
            </div>
            {comment.text ? <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-600 dark:text-zinc-300">{comment.text}</p> : null}
            {comment.image ? (
              <img src={comment.image} alt={`${comment.name} 的评论图片`} className="mt-3 max-h-72 w-full max-w-lg rounded-md border border-zinc-200 object-cover dark:border-white/10" />
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <button
                type="button"
                onClick={() => toggleCommentLike(comment.id)}
                aria-pressed={comment.liked}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2 transition hover:bg-zinc-200 dark:hover:bg-white/10 ${
                  comment.liked ? "text-coral-700 dark:text-coral-200" : ""
                }`}
              >
                <Heart size={14} fill={comment.liked ? "currentColor" : "none"} />
                {comment.likes} 点赞
              </button>
              <span className="inline-flex h-8 items-center gap-1.5">
                <MessageCircle size={14} />
                {comment.replies.length} 回复
              </span>
            </div>

            {comment.replies.length > 0 ? (
              <div className="mt-3 space-y-2 border-l border-zinc-200 pl-3 dark:border-white/10">
                {comment.replies.map((reply) => (
                  <div key={reply.id} className="flex items-start justify-between gap-3 text-sm text-zinc-600 dark:text-zinc-300">
                    <p className="min-w-0 leading-6">
                      <span className="font-medium text-zinc-950 dark:text-white">{reply.name}：</span>
                      {reply.text}
                    </p>
                    <button
                      type="button"
                      onClick={() => deleteReply(comment.id, reply.id)}
                      aria-label="删除回复"
                      className="grid size-7 shrink-0 place-items-center rounded-md text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-3 flex gap-2">
              <input
                value={replyText[comment.id] ?? ""}
                onChange={(event) => setReplyText({ ...replyText, [comment.id]: event.target.value })}
                placeholder="回复这条评论"
                className="h-9 min-w-0 flex-1 rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none placeholder:text-zinc-400 focus:border-teal-400 dark:border-white/10 dark:bg-zinc-900 dark:placeholder:text-zinc-500"
              />
              <button
                type="button"
                onClick={() => submitReply(comment.id)}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 dark:border-white/10 dark:text-zinc-200"
              >
                <Send size={14} />回复
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
