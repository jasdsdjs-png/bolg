import type { Metadata } from "next";
import { BlogPostManager } from "@/components/BlogPostManager";
import { getBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "博客写作",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default function BlogManagePage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BlogPostManager
        posts={getBlogPosts()}
        productionRequiresToken={process.env.NODE_ENV === "production" || Boolean(process.env.ARTICLE_ADMIN_TOKEN)}
      />
    </main>
  );
}
