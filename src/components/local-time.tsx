"use client";
// Shows a stored UTC time in the viewer's own timezone.
export function LocalTime({ iso }: { iso: string }) {
  return <time dateTime={iso} suppressHydrationWarning>{new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</time>;
}
