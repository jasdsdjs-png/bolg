import { NextResponse } from "next/server";
import { createDbPost, deleteDbPost, listDbPosts, updatePostMetric } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(request: Request) {
  const token = process.env.ARTICLE_ADMIN_TOKEN;
  if (!token && process.env.NODE_ENV !== "production") return true;
  if (!token) return false;

  const url = new URL(request.url);
  const supplied = request.headers.get("x-article-admin-token") ?? url.searchParams.get("token");
  return supplied === token;
}

function plainSummary(body: string) {
  return body
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[[^\]]+\]\([^)]+\)/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_`>~|[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
}

export async function GET() {
  return NextResponse.json({ posts: listDbPosts() });
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "没有权限发布内容" }, { status: 401 });
  }

  const data = await request.json();
  const title = String(data.title ?? "").trim();
  const body = String(data.body ?? "").trim();
  const summary = String(data.summary ?? "").trim();
  const tags = Array.isArray(data.tags)
    ? data.tags.map(String)
    : String(data.tags ?? "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

  if (!title || !body) {
    return NextResponse.json({ error: "标题和正文不能为空" }, { status: 400 });
  }

  const post = createDbPost({
    title,
    body,
    summary: summary || plainSummary(body),
    tags,
    category: String(data.category ?? "博客"),
    coverImage: String(data.coverImage ?? "").trim(),
  });

  return NextResponse.json({ post }, { status: 201 });
}

export async function PATCH(request: Request) {
  const data = await request.json().catch(() => ({}));
  const slug = String(data.slug ?? "").trim();
  const action = String(data.action ?? "").trim();
  const actionMap = {
    view: { metric: "views", delta: 1 },
    like: { metric: "likes", delta: 1 },
    unlike: { metric: "likes", delta: -1 },
    comment: { metric: "comments", delta: 1 },
    uncomment: { metric: "comments", delta: -1 },
  } as const;
  const update = actionMap[action as keyof typeof actionMap];

  if (!slug || !update) {
    return NextResponse.json({ error: "缺少互动参数" }, { status: 400 });
  }

  const metrics = updatePostMetric(slug, update.metric, update.delta);
  if (!metrics) {
    return NextResponse.json({ error: "博客不存在" }, { status: 404 });
  }

  return NextResponse.json({ metrics });
}

export async function DELETE(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "没有权限删除内容" }, { status: 401 });
  }

  const data = await request.json().catch(() => ({}));
  const slug = String(data.slug ?? "").trim();

  if (!slug || slug.includes("/") || slug.includes("\\") || slug.includes("..")) {
    return NextResponse.json({ error: "缺少博客标识" }, { status: 400 });
  }

  if (!deleteDbPost(slug)) {
    return NextResponse.json({ error: "博客不存在，或不是通过写作台发布的博客" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
