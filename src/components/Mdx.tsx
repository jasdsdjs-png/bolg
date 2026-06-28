/* eslint-disable @next/next/no-img-element */
import { MDXRemote } from "next-mdx-remote/rsc";
import React from "react";
import { CodeBlock } from "@/components/CodeBlock";
import { slugify } from "@/lib/content";

type CodeElementProps = React.HTMLAttributes<HTMLElement> & {
  children?: React.ReactNode;
};

function getCodeBlock(props: React.HTMLAttributes<HTMLPreElement>) {
  const child = React.Children.toArray(props.children)[0];
  if (!React.isValidElement<CodeElementProps>(child)) return null;

  const className = child.props.className ?? "";
  const language = className.match(/language-([\w-]+)/)?.[1];
  const code = String(child.props.children ?? "");

  return { code, language };
}

const components = {
  h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const text = String(children ?? "");
    return <h2 id={slugify(text)} className="scroll-mt-24" {...props}>{children}</h2>;
  },
  h3: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const text = String(children ?? "");
    return <h3 id={slugify(text)} className="scroll-mt-24" {...props}>{children}</h3>;
  },
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a className="font-medium text-teal-700 underline decoration-teal-300 underline-offset-4 dark:text-teal-200" {...props} />,
  img: (props: React.ImgHTMLAttributes<HTMLImageElement>) => <img alt="" className="rounded-lg border border-zinc-200 shadow-sm dark:border-white/10" {...props} />,
  pre: (props: React.HTMLAttributes<HTMLPreElement>) => {
    const block = getCodeBlock(props);
    if (block) return <CodeBlock code={block.code} language={block.language} />;

    return <pre className="overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-950 p-4 text-sm text-zinc-100 dark:border-white/10" {...props} />;
  },
  code: (props: React.HTMLAttributes<HTMLElement>) => <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-[0.9em] text-coral-700 dark:bg-white/10 dark:text-coral-200" {...props} />,
};

function escapeMarkdownForMdx(source: string) {
  let inFence = false;

  return source
    .split(/\r?\n/)
    .map((line) => {
      if (line.trimStart().startsWith("```")) {
        inFence = !inFence;
        return line;
      }

      if (inFence) return line;

      return line
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/{/g, "&#123;")
        .replace(/}/g, "&#125;");
    })
    .join("\n");
}

export function Mdx({ source, format = "mdx" }: { source: string; format?: "mdx" | "markdown" }) {
  return <MDXRemote source={format === "markdown" ? escapeMarkdownForMdx(source) : source} components={components} />;
}
