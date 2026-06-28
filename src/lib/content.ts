import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type ContentKind = "blog" | "article";

export type TocHeading = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type ContentItem = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  category: string;
  draft: boolean;
  readingTime: string;
  wordCount: number;
  views: number;
  likes: number;
  comments: number;
  coverImage?: string;
  firstImage?: string;
  displayImage?: string;
  kind: ContentKind;
  headings: TocHeading[];
  body: string;
};

const contentRoot = path.join(process.cwd(), "src", "content");

function getWordCount(content: string) {
  const plain = content
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/[#>*_`\-[\]()]/g, " ");
  const englishWords = plain.match(/[A-Za-z0-9]+/g)?.length ?? 0;
  const chineseChars = plain.match(/[\u4e00-\u9fa5]/g)?.length ?? 0;
  return englishWords + chineseChars;
}

function estimateReadingTime(wordCount: number) {
  return `${Math.max(1, Math.ceil(wordCount / 420))} 分钟`;
}

function normalizeTags(tags: unknown) {
  if (Array.isArray(tags)) return tags.map(String);
  if (typeof tags === "string") return tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  return [];
}

function firstMarkdownImage(content: string) {
  return content.match(/!\[[^\]]*\]\(([^)]+)\)/)?.[1];
}

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-") || "section";
}

function extractHeadings(content: string): TocHeading[] {
  return content
    .split(/\r?\n/)
    .map((line) => {
      const match = line.match(/^(##|###)\s+(.+)$/);
      if (!match) return null;
      const text = match[2].replace(/[#*_`]/g, "").trim();
      return { id: slugify(text), text, level: match[1].length as 2 | 3 };
    })
    .filter(Boolean) as TocHeading[];
}

export function getContent(kind: ContentKind): ContentItem[] {
  const dir = path.join(contentRoot, kind);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const { data, content } = matter(raw);
      const wordCount = getWordCount(content);
      const coverImage = data.coverImage ? String(data.coverImage) : undefined;
      const firstImage = firstMarkdownImage(content);

      return {
        slug: file.replace(/\.mdx?$/, ""),
        title: String(data.title ?? "未命名"),
        date: String(data.date ?? new Date().toISOString()),
        summary: String(data.summary ?? ""),
        tags: normalizeTags(data.tags),
        category: String(data.category ?? (kind === "blog" ? "博客" : "文章")),
        draft: Boolean(data.draft),
        readingTime: estimateReadingTime(wordCount),
        wordCount,
        views: Number(data.views ?? 0),
        likes: Number(data.likes ?? 0),
        comments: Number(data.comments ?? 0),
        coverImage,
        firstImage,
        displayImage: coverImage ?? firstImage,
        kind,
        headings: extractHeadings(content),
        body: content,
      };
    })
    .filter((item) => !item.draft)
    .sort((a, b) => Number(new Date(b.date)) - Number(new Date(a.date)));
}

export function getItem(kind: ContentKind, slug: string) {
  return getContent(kind).find((item) => item.slug === slug);
}