import { createClient } from "../lib/supabase/server";
import { getLang } from "../lib/get-lang";
import { todayISO } from "../lib/job-dates";
import HomeClient, {
  type HomeArticle,
  type HomeHighlightRow,
  type HomeJob,
  type HomeLink,
} from "./HomeClient";

const defaultHighlight: HomeHighlightRow = {
  text: "New opportunities added daily – Explore the latest jobs and take the next step in your career.",
  link: "/jobs",
};

// Homepage data is fetched on the server so the latest jobs, articles and
// links are in the initial HTML. Previously it loaded in the browser, so
// crawlers (Google Search, AdSense review) saw "No active jobs yet" and
// "No published articles yet". Search box and Hindi translation still run
// in the browser inside HomeClient.
export default async function Home() {
  const [supabase, lang] = await Promise.all([createClient(), getLang()]);

  const [jobsResult, blogsResult, highlightsResult, linksResult] = await Promise.all([
    supabase
      .from("jobs")
      .select("id, organization, company, title, post_name, state, location, qualification, total_vacancy, last_date, created_at")
      .eq("is_active", true)
      // Only jobs still open: last date is today or later, or not set.
      .or(`last_date.gte.${todayISO()},last_date.is.null`)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("blogs")
      .select("slug, category, title_en, description_en")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("highlights")
      .select("text, link")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("content_links")
      .select("id, title, url")
      .eq("group_key", "home")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <HomeClient
      jobs={(jobsResult.data || []) as HomeJob[]}
      articles={(blogsResult.data || []) as HomeArticle[]}
      highlight={(highlightsResult.data?.[0] as HomeHighlightRow | undefined) || defaultHighlight}
      homeLinks={(linksResult.data || []) as HomeLink[]}
      lang={lang}
    />
  );
}
