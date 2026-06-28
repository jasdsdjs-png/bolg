import type { Metadata } from "next";
import { Guestbook } from "@/components/Guestbook";

export const metadata: Metadata = { title: "留言", description: "访客留言与评论。" };

export default function GuestbookPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">Guestbook</p>
        <h1 className="mt-3 text-4xl font-semibold text-zinc-950 dark:text-white">留言</h1>
        <p className="mt-4 leading-7 text-zinc-600 dark:text-zinc-300">这里记录所有访问网站的人留下的话。留言支持回复，当前原型会保存在浏览器本地。</p>
      </div>
      <Guestbook />
    </section>
  );
}