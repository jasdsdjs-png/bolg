import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uploadDir = path.join(process.cwd(), "public", "uploads");

function isAuthorized(request: Request) {
  const token = process.env.ARTICLE_ADMIN_TOKEN;
  if (!token && process.env.NODE_ENV !== "production") return true;
  if (!token) return false;

  const url = new URL(request.url);
  const supplied = request.headers.get("x-article-admin-token") ?? url.searchParams.get("token");
  return supplied === token;
}

function extensionFor(file: File) {
  const fromName = path.extname(file.name).toLowerCase();
  if (/^\.(avif|gif|jpe?g|png|webp)$/.test(fromName)) return fromName;

  const fromType = file.type.split("/")[1]?.toLowerCase();
  if (fromType === "jpeg") return ".jpg";
  if (["avif", "gif", "png", "webp"].includes(fromType)) return `.${fromType}`;
  return null;
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "没有权限上传图片" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    return NextResponse.json({ error: "请上传图片文件" }, { status: 400 });
  }

  const extension = extensionFor(file);
  if (!extension) {
    return NextResponse.json({ error: "只支持 avif、gif、jpg、png、webp 图片" }, { status: 400 });
  }

  fs.mkdirSync(uploadDir, { recursive: true });

  const filename = `${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID()}${extension}`;
  const target = path.join(uploadDir, filename);
  fs.writeFileSync(target, Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
}
