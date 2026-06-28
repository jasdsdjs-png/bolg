"use client";

import { Check, ChevronDown, ChevronUp, Copy } from "lucide-react";
import { useMemo, useState } from "react";

type CodeBlockProps = {
  code: string;
  language?: string;
};

const keywordPattern =
  /\b(class|public|private|protected|return|if|else|for|while|do|switch|case|break|continue|const|let|var|function|void|int|long|double|float|bool|char|string|auto|true|false|null|nullptr|new|delete|using|namespace|include|from|import|def|self|in|and|or|not|try|catch|throw|extends|implements)\b/g;

function detectLanguage(code: string, language?: string) {
  if (language) return language.replace(/^language-/, "").toLowerCase();
  if (/#include|std::|vector<|cout|cin|->/.test(code)) return "cpp";
  if (/\bdef\s+\w+|from\s+\w+\s+import|print\(/.test(code)) return "python";
  if (/\bfunction\b|=>|console\.log|const\s+\w+\s*=/.test(code)) return "javascript";
  return "text";
}

function highlightLine(line: string) {
  const tokens = line.match(/\/\/.*|#include\b|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|[{}()[\]<>;,+\-*/=&|!.:]+|\s+|./g) ?? [];

  return tokens.map((token, index) => {
    let className = "text-slate-200";

    if (/^\/\/|^#/.test(token)) className = "text-slate-500";
    else if (/^["']/.test(token)) className = "text-emerald-300";
    else if (/^\d/.test(token)) className = "text-amber-300";
    else if (keywordPattern.test(token)) className = "text-fuchsia-300";
    else if (/^[{}()[\]<>;,+\-*/=&|!.:]+$/.test(token)) className = "text-cyan-300";

    keywordPattern.lastIndex = 0;

    return (
      <span key={`${token}-${index}`} className={className}>
        {token}
      </span>
    );
  });
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const normalizedCode = code.replace(/\n$/, "");
  const lines = useMemo(() => normalizedCode.split("\n"), [normalizedCode]);
  const detectedLanguage = detectLanguage(normalizedCode, language);
  const canCollapse = lines.length > 12;

  async function copyCode() {
    await navigator.clipboard.writeText(normalizedCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <figure className="not-prose my-6 overflow-hidden rounded-md border border-slate-700 bg-slate-950 shadow-sm">
      <div className="flex h-11 items-center justify-between border-b border-slate-700 bg-slate-900 px-4 text-sm">
        <span className="font-mono font-semibold text-white">{detectedLanguage}</span>
        <button
          type="button"
          onClick={copyCode}
          className="inline-flex h-8 items-center gap-2 rounded px-2 font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
        >
          {copied ? <Check size={15} className="text-emerald-300" /> : <Copy size={15} />}
          {copied ? "已复制" : "复制"}
        </button>
      </div>
      <div className={`overflow-x-auto ${collapsed ? "max-h-80 overflow-y-hidden" : ""}`}>
        <code className="block min-w-max bg-slate-950 py-3 font-mono text-[13px] leading-6 text-slate-200">
          {lines.map((line, index) => (
            <span key={index} className="grid grid-cols-[3.25rem_minmax(0,1fr)] pr-4">
              <span className="select-none border-r border-slate-800 pr-3 text-right text-slate-500">{index + 1}</span>
              <span className="whitespace-pre pl-4">{highlightLine(line) || "\u00a0"}</span>
            </span>
          ))}
        </code>
      </div>
      {canCollapse ? (
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          className="flex h-9 w-full items-center justify-center gap-1 border-t border-slate-800 bg-slate-950 text-xs font-medium text-slate-400 transition hover:bg-slate-900 hover:text-white"
        >
          {collapsed ? "展开" : "收起"}
          {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
      ) : null}
    </figure>
  );
}
