import { Github, Mail, MapPin, Rss, Tags, FolderOpen, FileText } from "lucide-react";
import { EmailContactButton } from "@/components/EmailContactButton";
import type { ContentItem } from "@/lib/content";
import { site } from "@/lib/site";

export function BlogSidebar({ posts }: { posts: ContentItem[] }) {
  const tags = Array.from(new Set(posts.flatMap((post) => post.tags)));
  const categories = Array.from(new Set(posts.map((post) => post.category)));
  const words = posts.reduce((sum, post) => sum + post.wordCount, 0);

  return (
    <aside className="hidden w-[280px] shrink-0 space-y-4 lg:block">
      <section className="rounded-lg border border-zinc-200 bg-white p-5 text-center shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <div className="mx-auto grid size-[90px] place-items-center rounded-full border-[3px] border-zinc-100 bg-zinc-950 text-2xl font-semibold text-white shadow-sm dark:border-white/10 dark:bg-white dark:text-zinc-950">LY</div>
        <h2 className="mt-3 text-lg font-semibold text-zinc-950 dark:text-white">{site.author}</h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">写作 / 代码 / 个人站</p>
        <p className="mt-2 flex items-center justify-center gap-1 text-xs text-zinc-400"><MapPin size={13} /> China</p>
        <div className="mt-4 grid grid-cols-3 border-y border-zinc-100 py-3 dark:border-white/10">
          <div><strong className="block font-serif text-lg text-zinc-950 dark:text-white">{posts.length}</strong><span className="text-[11px] uppercase text-zinc-400">Posts</span></div>
          <div className="border-x border-zinc-100 dark:border-white/10"><strong className="block font-serif text-lg text-zinc-950 dark:text-white">{categories.length}</strong><span className="text-[11px] uppercase text-zinc-400">Cats</span></div>
          <div><strong className="block font-serif text-lg text-zinc-950 dark:text-white">{tags.length}</strong><span className="text-[11px] uppercase text-zinc-400">Tags</span></div>
        </div>
        <div className="mt-4 flex justify-center gap-2">
          <a href="https://github.com/" className="grid size-9 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white" aria-label="访问 GitHub 主页" title="访问 GitHub 主页"><Github size={17} /></a>
          <EmailContactButton className="grid size-9 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white" ariaLabel="发送邮件给 Cazen" title="发送邮件给 Cazen"><Mail size={17} /></EmailContactButton>
          <a href="/rss.xml" className="grid size-9 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white" aria-label="订阅 RSS 更新" title="订阅 RSS 更新"><Rss size={17} /></a>
        </div>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white"><FileText size={15} />站点统计</h3>
        <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
          <div className="flex justify-between"><span>文章数</span><strong className="font-serif text-zinc-950 dark:text-white">{posts.length}</strong></div>
          <div className="flex justify-between"><span>总字数</span><strong className="font-serif text-zinc-950 dark:text-white">{words}</strong></div>
          <div className="flex justify-between"><span>分类数</span><strong className="font-serif text-zinc-950 dark:text-white">{categories.length}</strong></div>
        </div>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white"><FolderOpen size={15} />分类</h3>
        <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
          {categories.map((category) => <div key={category} className="flex justify-between"><span>{category}</span><span>{posts.filter((post) => post.category === category).length}</span></div>)}
        </div>
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white"><Tags size={15} />标签</h3>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => <span key={tag} className="rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">#{tag}</span>)}
        </div>
      </section>
    </aside>
  );
}
