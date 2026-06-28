import type { Metadata } from "next";
import { ArticleManager } from "@/components/ArticleManager";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "文章管理",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default function ArticleManagePage() {
  const articles = getContent("article");

  return (
    <ArticleManager
      articles={articles}
      productionRequiresToken={process.env.NODE_ENV === "production" || Boolean(process.env.ARTICLE_ADMIN_TOKEN)}
    />
  );
}
