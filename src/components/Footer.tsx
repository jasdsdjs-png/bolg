import { Mail } from "lucide-react";
import { EmailContactButton } from "@/components/EmailContactButton";
import { site } from "@/lib/site";

const iconButtonClass =
  "grid size-9 place-items-center rounded-full border border-zinc-200 text-zinc-600 transition hover:border-teal-300 hover:text-teal-700 dark:border-white/10 dark:text-zinc-300 dark:hover:border-teal-400 dark:hover:text-teal-200";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200/70 py-10 dark:border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 text-sm text-zinc-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8 dark:text-zinc-400">
        <p>© 2026 {site.author}. Built with Next.js, MDX and a little motion.</p>
        <div className="flex gap-3">
          {site.socials.map(({ href, label, icon: Icon }) =>
            label === "Email" ? (
              <EmailContactButton key={label} className={iconButtonClass}>
                <Mail size={17} />
              </EmailContactButton>
            ) : (
              <a key={label} href={href} aria-label={label} title={label} className={iconButtonClass}>
                <Icon size={17} />
              </a>
            )
          )}
        </div>
      </div>
    </footer>
  );
}
