import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const articleDir = path.join(process.cwd(), "src", "content", "article");

function isAuthorized(request: Request) {
  const token = process.env.ARTICLE_ADMIN_TOKEN;
  if (!token && process.env.NODE_ENV !== "production") return true;
  if (!token) return false;

  const url = new URL(request.url);
  const supplied = request.headers.get("x-article-admin-token") ?? url.searchParams.get("token");
  return supplied === token;
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function safeFilename(name: string) {
  const extension = path.extname(name).toLowerCase();
  const base = path.basename(name, extension).trim();

  if (![".md", ".mdx"].includes(extension)) return null;

  const normalized = base
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return `${normalized || "article"}${extension}`;
}

function resolveInsideArticleDir(filename: string) {
  const target = path.resolve(articleDir, filename);
  const root = path.resolve(articleDir);
  if (target !== root && target.startsWith(`${root}${path.sep}`)) return target;
  return null;
}

function fileForSlug(slug: string) {
  if (!fs.existsSync(articleDir)) return null;

  return fs
    .readdirSync(articleDir)
    .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"))
    .find((file) => file.replace(/\.mdx?$/, "") === slug);
}

function addFrontmatterIfMissing(content: string, title: string) {
  if (content.trimStart().startsWith("---")) return content;

  return [
    "---",
    `title: "${title.replace(/"/g, '\\"')}"`,
    `date: "${new Date().toISOString().slice(0, 10)}"`,
    "summary: \"\"",
    "tags: []",
    "category: \"文章\"",
    "draft: false",
    "---",
    "",
    content,
  ].join("\n");
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) return jsonError("没有权限上传文章", 401);

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return jsonError("请上传 .md 或 .mdx 文件", 400);
  }

  const filename = safeFilename(file.name);
  if (!filename) return jsonError("只支持 .md 或 .mdx 文件", 400);

  const target = resolveInsideArticleDir(filename);
  if (!target) return jsonError("文件名不合法", 400);

  fs.mkdirSync(articleDir, { recursive: true });

  const raw = Buffer.from(await file.arrayBuffer()).toString("utf8");
  const title = path.basename(filename, path.extname(filename));
  const content = addFrontmatterIfMissing(raw, title);
  fs.writeFileSync(target, content, "utf8");

  revalidatePath("/articles");

  return NextResponse.json({
    article: {
      filename,
      slug: filename.replace(/\.mdx?$/, ""),
      title,
    },
  }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!isAuthorized(request)) return jsonError("没有权限删除文章", 401);

  const data = await request.json().catch(() => ({}));
  const slug = String(data.slug ?? "").trim();
  if (!slug || slug.includes("/") || slug.includes("\\") || slug.includes("..")) {
    return jsonError("缺少文章标识", 400);
  }

  const filename = fileForSlug(slug);
  if (!filename) return jsonError("文章不存在", 404);

  const target = resolveInsideArticleDir(filename);
  if (!target || !fs.existsSync(target)) return jsonError("文章不存在", 404);

  fs.unlinkSync(target);
  revalidatePath("/articles");

  return NextResponse.json({ ok: true });
}
