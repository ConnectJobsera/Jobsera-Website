import { createClient } from "../../lib/supabase/server";
import { getLang } from "../../lib/get-lang";
import { isJobExpired, todayISO } from "../../lib/job-dates";
import JobsClient, { type Job } from "./JobsClient";

// Jobs are fetched on the server so the full list is in the initial HTML.
// Previously the page loaded jobs in the browser, so crawlers (Google
// Search, AdSense review) only saw "0 Jobs Found" / "Loading jobs...".
// Search, filters, pagination and Hindi translation still run in the browser
// inside JobsClient.
export default async function JobsPage() {
  const [supabase, lang] = await Promise.all([createClient(), getLang()]);

  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading jobs:", error);
  }

  // Open jobs first, expired jobs (last_date before today) pushed to the end
  // so they land on the last pages. Within each group the query's
  // newest-first order is kept (Array.prototype.sort is stable).
  const today = todayISO();
  const jobs = ((data || []) as Job[]).sort(
    (a, b) => Number(isJobExpired(a.last_date, today)) - Number(isJobExpired(b.last_date, today))
  );

  return <JobsClient initialJobs={jobs} initialLang={lang} loadError={Boolean(error)} />;
}
