// Shared helpers for deciding whether a job's application window has closed.
// A job is "expired" once its last_date is strictly before today — the last
// date itself still counts as open. Jobs with no last_date never expire.

// Today's date as "YYYY-MM-DD" in India time (Asia/Kolkata), matching the
// format of the `last_date` column so plain string comparison works. A fixed
// timezone keeps the server (which may run in UTC) and the visitor's browser
// in agreement about which jobs are expired.
export function todayISO(): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isJobExpired(lastDate: string | null | undefined, today = todayISO()): boolean {
  if (!lastDate) return false;
  return lastDate.slice(0, 10) < today;
}
