"use client";

import { CalendarDays, Eye, Heart, MessageCircle, Type } from "lucide-react";
import { useEffect, useState } from "react";
import { formatNumber } from "@/lib/format";

type BlogStatsProps = {
  slug: string;
  dateLabel: string;
  initialViews: number;
  initialLikes: number;
  initialComments: number;
  wordCount: number;
};

type Metrics = {
  views: number;
  likes: number;
  comments: number;
};

type MetricAction = "view" | "like" | "unlike" | "comment" | "uncomment";
type MetricsUpdate = Partial<Metrics>;

async function updateMetric(slug: string, action: MetricAction) {
  const response = await fetch("/api/posts", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug, action }),
  });

  if (!response.ok) return null;
  const result = await response.json().catch(() => ({}));
  return result.metrics as Metrics | undefined;
}

export function BlogStats({ slug, dateLabel, initialViews, initialLikes, initialComments, wordCount }: BlogStatsProps) {
  const [metrics, setMetrics] = useState<Metrics>({
    views: initialViews,
    likes: initialLikes,
    comments: initialComments,
  });

  useEffect(() => {
    let ignore = false;
    updateMetric(slug, "view").then((next) => {
      if (!ignore && next) setMetrics(next);
    });

    function handleUpdate(event: Event) {
      const detail = (event as CustomEvent<MetricsUpdate>).detail;
      if (detail) setMetrics((current) => ({ ...current, ...detail }));
    }

    window.addEventListener(`blog-metrics:${slug}`, handleUpdate);
    return () => {
      ignore = true;
      window.removeEventListener(`blog-metrics:${slug}`, handleUpdate);
    };
  }, [slug]);

  return (
    <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
      <span className="inline-flex items-center gap-2"><CalendarDays size={16} />{dateLabel}</span>
      <span className="inline-flex items-center gap-2"><Eye size={16} />{formatNumber(metrics.views)} 浏览</span>
      <span className="inline-flex items-center gap-2"><MessageCircle size={16} />{formatNumber(metrics.comments)} 评论</span>
      <span className="inline-flex items-center gap-2"><Heart size={16} />{formatNumber(metrics.likes)} 点赞</span>
      <span className="inline-flex items-center gap-2"><Type size={16} />{formatNumber(wordCount)} 字</span>
    </div>
  );
}

export async function updateBlogMetric(slug: string, action: Exclude<MetricAction, "view">, options: { broadcast?: boolean } = {}) {
  const metrics = await updateMetric(slug, action);
  if (metrics && options.broadcast !== false) {
    window.dispatchEvent(new CustomEvent(`blog-metrics:${slug}`, { detail: metrics }));
  }
  return metrics;
}

export function syncBlogCommentCount(slug: string, comments: number) {
  window.dispatchEvent(new CustomEvent(`blog-metrics:${slug}`, { detail: { comments } }));
}
