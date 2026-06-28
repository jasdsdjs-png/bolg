import { getBlogPosts } from "@/lib/blog";
import { site } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char] ?? char);
}

export async function GET() {
  const posts = getBlogPosts();
  const items = posts
    .map((post) => `
      <item>
        <title>${escapeXml(post.title)}</title>
        <description>${escapeXml(post.summary)}</description>
        <link>${site.url}/blog/${post.slug}</link>
        <guid>${site.url}/blog/${post.slug}</guid>
        <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      </item>`)
    .join("");

  const feed = `<?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0">
    <channel>
      <title>${escapeXml(site.name)}</title>
      <description>${escapeXml(site.description)}</description>
      <link>${site.url}</link>
      ${items}
    </channel>
  </rss>`;

  return new Response(feed, { headers: { "content-type": "application/xml; charset=utf-8" } });
}