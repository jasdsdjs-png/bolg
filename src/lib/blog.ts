import { getContent, type ContentItem, type TocHeading } from "./content";
import { getDbPost, listDbPosts, type DbPost } from "./db";

function normalizeTags(tags: string) {
  try {
    const parsed = JSON.parse(tags);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  }
}

function wordCount(content: string) {
  const chinese = content.match(/[\u4e00-\u9fa5]/g)?.length ?? 0;
  const words = content.match(/[A-Za-z0-9]+/g)?.length ?? 0;
  return chinese + words;
}

function firstMarkdownImage(content: string) {
  return content.match(/!\[[^\]]*\]\(([^)]+)\)/)?.[1];
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-") || "section";
}

function headings(content: string): TocHeading[] {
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

export function dbPostToContent(post: DbPost): ContentItem {
  const count = wordCount(post.body);
  const firstImage = firstMarkdownImage(post.body);

  return {
    slug: post.slug,
    title: post.title,
    date: post.createdAt,
    summary: post.summary,
    tags: normalizeTags(post.tags),
    category: post.category,
    draft: false,
    readingTime: `${Math.max(1, Math.ceil(count / 420))} 分钟`,
    wordCount: count,
    views: post.views,
    likes: post.likes,
    comments: post.comments,
    coverImage: post.coverImage ?? undefined,
    firstImage,
    displayImage: post.coverImage ?? firstImage,
    kind: "blog",
    headings: headings(post.body),
    body: post.body,
  };
}

export function getBlogPosts() {
  const markdownPosts = getContent("blog");
  const dbPosts = listDbPosts().map(dbPostToContent);
  return [...dbPosts, ...markdownPosts].sort((a, b) => Number(new Date(b.date)) - Number(new Date(a.date)));
}

export function getBlogPost(slug: string) {
  const dbPost = getDbPost(slug);
  if (dbPost) return dbPostToContent(dbPost);
  return getContent("blog").find((post) => post.slug === slug);
}