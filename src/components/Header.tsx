import Link from "next/link";
import { PenTool } from "lucide-react";
import { site } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="site-header sticky top-0 z-50 border-b border-zinc-200/70 bg-[#f8faf7]/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#090b10]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="site-brand flex items-center gap-2 font-semibold text-zinc-950 dark:text-white">
          <span className="site-brand-icon grid size-9 place-items-center rounded-full bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950">
            <PenTool size={16} />
          </span>
          <span>{site.shortName}</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="site-nav-link rounded-full px-4 py-2 text-sm text-zinc-600 transition hover:bg-white hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
