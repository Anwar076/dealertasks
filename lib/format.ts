import { format, formatDistanceToNowStrict } from "date-fns";
import { nl } from "date-fns/locale";

export function formatDate(value?: Date | null) {
  if (!value) return "—";
  return format(value, "d MMMM yyyy", { locale: nl });
}

export function formatRelativeDuration(date?: Date | null) {
  if (!date) return "—";
  return formatDistanceToNowStrict(date, { locale: nl, addSuffix: false });
}

export function formatKm(value?: number | null) {
  if (!value && value !== 0) return "—";
  return new Intl.NumberFormat("nl-NL").format(value) + " km";
}
