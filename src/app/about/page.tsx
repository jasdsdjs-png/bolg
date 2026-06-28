import type { Metadata } from "next";
import { ArrowUpRight, Mail } from "lucide-react";
import { EmailContactButton } from "@/components/EmailContactButton";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "关于", description: "关于作者和这个站点。" };

const timeline = [
  { year: "现在", title: "打磨个人知识系统", text: "把写作、项目、阅读和 AI 工作流整合成可复用的方法。" },
  { year: "2025", title: "持续构建前端与产品实验", text: "用小项目验证想法，关注真实使用体验和长期维护成本。" },
  { year: "更早", title: "记录技术与生活", text: "从零散笔记开始，慢慢形成自己的主题地图。" },
];

export default function AboutPage() {
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
      <aside>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">About</p>
        <h1 className="mt-3 text-4xl font-semibold text-zinc-950 dark:text-white">你好，我是{site.author}。</h1>
        <p className="mt-5 leading-8 text-zinc-600 dark:text-zinc-300">
          我喜欢把复杂问题拆成可以行动的小块，也喜欢在写作里保留判断的来路。这个站点会持续记录技术、产品、阅读和生活里的观察。
        </p>
        <EmailContactButton className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-medium text-white transition hover:bg-teal-700 dark:bg-white dark:text-zinc-950">
          <Mail size={17} /> 发邮件联系
        </EmailContactButton>
      </aside>
      <div className="space-y-5">
        {timeline.map((item) => (
          <div key={item.year} className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{item.year}</p>
            <h2 className="mt-2 text-xl font-semibold text-zinc-950 dark:text-white">{item.title}</h2>
            <p className="mt-3 leading-7 text-zinc-600 dark:text-zinc-300">{item.text}</p>
          </div>
        ))}
        <a href="/rss.xml" className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-200">订阅 RSS <ArrowUpRight size={16} /></a>
      </div>
    </section>
  );
}
