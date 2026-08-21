import { formatDuration, intervalToDuration } from "date-fns";

export function calculateDelay({
  targetDate,
  now = new Date(),
}: {
  targetDate?: Date | null;
  now?: Date;
}) {
  if (!targetDate || now.getTime() <= targetDate.getTime()) {
    return null;
  }
  return intervalToDuration({ start: targetDate, end: now });
}

export function formatDelayDutch(delay: ReturnType<typeof calculateDelay>) {
  if (!delay) return null;
  const rendered = formatDuration(delay, {
    format: ["days", "hours", "minutes"],
    zero: false,
    delimiter: " ",
    locale: undefined,
  });
  if (!rendered) return "minder dan 1 minuut";
  return rendered
    .replace("days", "dagen")
    .replace("day", "dag")
    .replace("hours", "uur")
    .replace("hour", "uur")
    .replace("minutes", "minuten")
    .replace("minute", "minuut");
}
