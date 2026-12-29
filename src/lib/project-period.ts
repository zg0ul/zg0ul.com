// ar-EG supplies the same month names as the published Arabic résumé.
// UTC avoids showing the previous month when an ISO date starts at midnight.
export function projectMonth(date: string | null, ar: boolean) {
  if (!date) return null;
  const value = new Date(date);
  if (!Number.isFinite(value.getTime())) return null;
  return value.toLocaleDateString(ar ? "ar-EG" : "en-US", {
    month: "long",
    year: "numeric",
    numberingSystem: "latn",
    calendar: "gregory",
    timeZone: "UTC",
  });
}
