import "server-only";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { slugify } from "./content";

export type DbPost = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  tags: string;
  category: string;
  coverImage: string | null;
  views: number;
  likes: number;
  comments: number;
  createdAt: string;
  updatedAt: string;
};

export type PostMetrics = {
  views: number;
  likes: number;
  comments: number;
};

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "blog.sqlite");

let db: Database.Database | null = null;

function getDb() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!db) {
    db = new Database(dbPath);
    db.pragma("journal_mode = WAL");
    db.exec(`
      CREATE TABLE IF NOT EXISTS posts (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        body TEXT NOT NULL,
        tags TEXT NOT NULL DEFAULT '[]',
        category TEXT NOT NULL DEFAULT '博客',
        coverImage TEXT,
        views INTEGER NOT NULL DEFAULT 0,
        likes INTEGER NOT NULL DEFAULT 0,
        comments INTEGER NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    `);
  }
  return db;
}

function uniqueSlug(base: string) {
  const database = getDb();
  let slug = base || "post";
  let index = 2;
  while (database.prepare("SELECT 1 FROM posts WHERE slug = ?").get(slug)) {
    slug = `${base}-${index}`;
    index += 1;
  }
  return slug;
}

export function listDbPosts(): DbPost[] {
  return getDb().prepare("SELECT * FROM posts ORDER BY datetime(createdAt) DESC").all() as DbPost[];
}

export function getDbPost(slug: string): DbPost | undefined {
  return getDb().prepare("SELECT * FROM posts WHERE slug = ?").get(slug) as DbPost | undefined;
}

export function getPostMetrics(slug: string): PostMetrics | undefined {
  return getDb().prepare("SELECT views, likes, comments FROM posts WHERE slug = ?").get(slug) as PostMetrics | undefined;
}

export function updatePostMetric(slug: string, metric: keyof PostMetrics, delta: 1 | -1) {
  const allowed = new Set<keyof PostMetrics>(["views", "likes", "comments"]);
  if (!allowed.has(metric)) return undefined;

  const expression = delta > 0 ? `${metric} + 1` : `MAX(${metric} - 1, 0)`;
  const result = getDb().prepare(`UPDATE posts SET ${metric} = ${expression}, updatedAt = @updatedAt WHERE slug = @slug`).run({
    slug,
    updatedAt: new Date().toISOString(),
  });

  if (result.changes === 0) return undefined;
  return getPostMetrics(slug);
}

export function deleteDbPost(slug: string) {
  const result = getDb().prepare("DELETE FROM posts WHERE slug = ?").run(slug);
  return result.changes > 0;
}

export function createDbPost(input: {
  title: string;
  summary: string;
  body: string;
  tags: string[];
  category: string;
  coverImage?: string;
}) {
  const now = new Date().toISOString();
  const slug = uniqueSlug(slugify(input.title));
  const tags = JSON.stringify(input.tags);

  getDb()
    .prepare(
      `INSERT INTO posts (slug, title, summary, body, tags, category, coverImage, views, likes, comments, createdAt, updatedAt)
       VALUES (@slug, @title, @summary, @body, @tags, @category, @coverImage, 0, 0, 0, @createdAt, @updatedAt)`
    )
    .run({
      slug,
      title: input.title,
      summary: input.summary,
      body: input.body,
      tags,
      category: input.category || "博客",
      coverImage: input.coverImage || null,
      createdAt: now,
      updatedAt: now,
    });

  return getDbPost(slug)!;
}
