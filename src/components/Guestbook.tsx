"use client";
/* eslint-disable @next/next/no-img-element */

import { Heart, ImagePlus, MessageCircle, Send, Trash2, X } from "lucide-react";
import { useState } from "react";

type Reply = {
  id: string;
  name: string;
  text: string;
  date: string;
};

type Message = {
  id: string;
  name: string;
  text: string;
  date: string;
  image?: string;
  likes: number;
  liked: boolean;
  replies: Reply[];
};

function generateGuestName() {
  return `网友${Math.floor(1000 + Math.random() * 9000)}`;
}

function readMessages(): Message[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem("guestbook:messages");
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.map((message) => ({
      ...message,
      name: String(message.name || generateGuestName()),
      text: String(message.text ?? ""),
      date: String(message.date ?? new Date().toISOString()),
      image: message.image ? String(message.image) : undefined,
      likes: Number(message.likes ?? 0),
      liked: Boolean(message.liked),
      replies: Array.isArray(message.replies)
        ? message.replies.map((reply: Partial<Reply>) => ({
            id: String(reply.id ?? crypto.randomUUID()),
            name: String(reply.name || generateGuestName()),
            text: String(reply.text ?? ""),
            date: String(reply.date ?? new Date().toISOString()),
          }))
        : [],
    }));
  } catch {
    return [];
  }
}

export function Guestbook() {
  const [messages, setMessages] = useState<Message[]>(readMessages);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  function persist(next: Message[]) {
    setMessages(next);
    localStorage.setItem("guestbook:messages", JSON.stringify(next));
  }

  async function handleImageFile(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

    setImage(dataUrl);
  }

  function addMessage() {
    if (!text.trim() && !image.trim()) return;

    persist([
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
      ...messages,
    ]);
    setText("");
    setImage("");
  }

  function deleteMessage(id: string) {
    persist(messages.filter((message) => message.id !== id));
  }

  function toggleMessageLike(id: string) {
    persist(
      messages.map((message) => {
        if (message.id !== id) return message;
        const nextLiked = !message.liked;
        return {
          ...message,
          liked: nextLiked,
          likes: Math.max(0, message.likes + (nextLiked ? 1 : -1)),
        };
      })
    );
  }

  function addReply(id: string) {
    const body = replyText[id]?.trim();
    if (!body) return;

    persist(
      messages.map((message) =>
        message.id === id
          ? {
              ...message,
              replies: [
                ...message.replies,
                {
                  id: crypto.randomUUID(),
                  name: name.trim() || generateGuestName(),
                  text: body,
                  date: new Date().toISOString(),
                },
              ],
            }
          : message
      )
    );
    setReplyText({ ...replyText, [id]: "" });
  }

  function deleteReply(messageId: string, replyId: string) {
    persist(
      messages.map((message) =>
        message.id === messageId
          ? { ...message, replies: message.replies.filter((reply) => reply.id !== replyId) }
          : message
      )
    );
  }

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-zinc-950 dark:text-white">留言与互动</h2>
        <span className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 px-4 text-sm text-zinc-600 dark:border-white/10 dark:text-zinc-300">
          <MessageCircle size={16} />
          {messages.length} 条留言
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[180px_1fr_auto]">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="昵称，不填则自动生成"
          className="h-11 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none placeholder:text-zinc-400 focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950 dark:placeholder:text-zinc-500"
        />
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="写一条留言"
          className="h-11 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none placeholder:text-zinc-400 focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950 dark:placeholder:text-zinc-500"
        />
        <button
          type="button"
          onClick={addMessage}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-zinc-950"
        >
          <Send size={16} />
          发送
        </button>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
        <input
          value={image}
          onChange={(event) => setImage(event.target.value)}
          placeholder="图片 URL，可选"
          className="h-10 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none placeholder:text-zinc-400 focus:border-teal-400 dark:border-white/10 dark:bg-zinc-950 dark:placeholder:text-zinc-500"
        />
        <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 dark:border-white/10 dark:text-zinc-200">
          <ImagePlus size={16} />
          上传图片
          <input className="sr-only" type="file" accept="image/*" onChange={(event) => handleImageFile(event.target.files?.[0])} />
        </label>
      </div>

      {image ? (
        <div className="mt-3 flex items-start gap-3">
          <img src={image} alt="留言图片预览" className="max-h-48 w-full max-w-sm rounded-md border border-zinc-200 object-cover dark:border-white/10" />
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
        {messages.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            <MessageCircle className="mr-1 inline" size={15} />
            暂无留言，先留下一句吧。
          </p>
        ) : null}

        {messages.map((message) => (
          <div key={message.id} className="rounded-md bg-zinc-50 p-3 dark:bg-zinc-950/50">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-zinc-950 dark:text-white">{message.name}</p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {new Date(message.date).toLocaleDateString("zh-CN")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteMessage(message.id)}
                aria-label="删除留言"
                className="grid size-8 shrink-0 place-items-center rounded-md text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <Trash2 size={15} />
              </button>
            </div>

            {message.text ? <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-600 dark:text-zinc-300">{message.text}</p> : null}
            {message.image ? (
              <img src={message.image} alt={`${message.name} 的留言图片`} className="mt-3 max-h-72 w-full max-w-lg rounded-md border border-zinc-200 object-cover dark:border-white/10" />
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <button
                type="button"
                onClick={() => toggleMessageLike(message.id)}
                aria-pressed={message.liked}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2 transition hover:bg-zinc-200 dark:hover:bg-white/10 ${
                  message.liked ? "text-coral-700 dark:text-coral-200" : ""
                }`}
              >
                <Heart size={14} fill={message.liked ? "currentColor" : "none"} />
                {message.likes} 点赞
              </button>
              <span className="inline-flex h-8 items-center gap-1.5">
                <MessageCircle size={14} />
                {message.replies.length} 回复
              </span>
            </div>

            {message.replies.length > 0 ? (
              <div className="mt-3 space-y-2 border-l border-zinc-200 pl-3 dark:border-white/10">
                {message.replies.map((reply) => (
                  <div key={reply.id} className="flex items-start justify-between gap-3 text-sm text-zinc-600 dark:text-zinc-300">
                    <p className="min-w-0 leading-6">
                      <span className="font-medium text-zinc-950 dark:text-white">{reply.name}：</span>
                      {reply.text}
                    </p>
                    <button
                      type="button"
                      onClick={() => deleteReply(message.id, reply.id)}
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
                value={replyText[message.id] ?? ""}
                onChange={(event) => setReplyText({ ...replyText, [message.id]: event.target.value })}
                placeholder="回复这条留言"
                className="h-9 min-w-0 flex-1 rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none placeholder:text-zinc-400 focus:border-teal-400 dark:border-white/10 dark:bg-zinc-900 dark:placeholder:text-zinc-500"
              />
              <button
                type="button"
                onClick={() => addReply(message.id)}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 dark:border-white/10 dark:text-zinc-200"
              >
                <Send size={14} />
                回复
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
