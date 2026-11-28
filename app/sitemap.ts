import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { todayISO } from "../lib/job-dates";

const baseUrl = "https://www.thejobsera.com";

// Rebuild the sitemap at most once an hour so newly published jobs and
// articles appear without a redeploy.
export const revalidate = 3600;

type SitemapJob = { id: string; created_at: string | null };
type SitemapBlog = { slug: string; created_at: string | null };

function toDate(value: string | null): Date {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/jobs`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/blogs`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/privacy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];

  // Public (publishable-key) client without cookies: the sitemap is not a
  // per-visitor page, and RLS already limits this key to public rows.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const [jobsResult, blogsResult] = await Promise.all([
    supabase
      .from("jobs")
      .select("id, created_at")
      .eq("is_active", true)
      // Only list jobs still open for applications.
      .or(`last_date.gte.${todayISO()},last_date.is.null`)
      .order("created_at", { ascending: false }),
    supabase
      .from("blogs")
      .select("slug, created_at")
      .eq("is_published", true)
      .order("created_at", { ascending: false }),
  ]);

  const blogPages: MetadataRoute.Sitemap = ((blogsResult.data || []) as SitemapBlog[]).map((blog) => ({
    url: `${baseUrl}/blogs/${encodeURIComponent(blog.slug)}`,
    lastModified: toDate(blog.created_at),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const jobPages: MetadataRoute.Sitemap = ((jobsResult.data || []) as SitemapJob[]).map((job) => ({
    url: `${baseUrl}/jobs/${job.id}`,
    lastModified: toDate(job.created_at),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticPages, ...blogPages, ...jobPages];
}
