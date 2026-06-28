"use client";

import type { ReactNode } from "react";
import { Copy, ExternalLink, X } from "lucide-react";
import { useState } from "react";
import { site } from "@/lib/site";

type EmailContactButtonProps = {
  children: ReactNode;
  className: string;
  ariaLabel?: string;
  title?: string;
};

export function EmailContactButton({ children, className, ariaLabel = "选择邮箱服务", title = "选择邮箱服务" }: EmailContactButtonProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [open, setOpen] = useState(false);
  const encodedEmail = encodeURIComponent(site.email);
  const emailOptions = [
    {
      label: "Gmail",
      description: "打开网页版 Gmail 写信页，并自动填写收件人",
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodedEmail}`,
    },
    {
      label: "Outlook",
      description: "打开 Outlook 网页写信页，并自动填写收件人",
      href: `https://outlook.live.com/mail/0/deeplink/compose?to=${encodedEmail}`,
    },
    {
      label: "QQ 邮箱",
      description: "打开 QQ 邮箱网页端；登录后可写信给下方邮箱",
      href: "https://mail.qq.com/",
    },
    {
      label: "默认邮件应用",
      description: "使用系统绑定的邮件客户端",
      href: `mailto:${site.email}`,
    },
  ];

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      const input = document.createElement("textarea");
      input.value = site.email;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.append(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }

    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1500);
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={ariaLabel} title={title} className={className}>
        {children}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/30 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="email-dialog-title">
          <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-4 shadow-xl dark:border-white/10 dark:bg-zinc-950">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="email-dialog-title" className="font-semibold text-zinc-950 dark:text-white">
                  选择邮箱服务
                </h2>
                <p className="mt-1 text-xs leading-5 text-zinc-500 dark:text-zinc-400">{site.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="关闭"
                className="grid size-8 shrink-0 place-items-center rounded-md text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 grid gap-2">
              {emailOptions.map((option) => (
                <a
                  key={option.label}
                  href={option.href}
                  target={option.href.startsWith("http") ? "_blank" : undefined}
                  rel={option.href.startsWith("http") ? "noreferrer" : undefined}
                  className="flex items-center justify-between gap-3 rounded-md border border-zinc-200 p-3 text-left transition hover:border-teal-300 hover:bg-teal-50/60 dark:border-white/10 dark:hover:border-teal-400 dark:hover:bg-teal-400/10"
                >
                  <span>
                    <span className="block text-sm font-medium text-zinc-950 dark:text-white">{option.label}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-zinc-500 dark:text-zinc-400">{option.description}</span>
                  </span>
                  <ExternalLink className="shrink-0 text-zinc-400" size={15} />
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={copyEmail}
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-zinc-950 px-3 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Copy size={15} />
              {copiedEmail ? "邮箱已复制" : "复制邮箱地址"}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
