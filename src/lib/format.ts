export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** "HH:MM" in Hong Kong time (UTC+8), independent of the runtime's ICU/locale. */
export function formatHktTime(iso: string | null | undefined): string {
  if (!iso) return "--:--";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "--:--";
  const hkt = new Date(ms + 8 * 3600 * 1000);
  return `${pad2(hkt.getUTCHours())}:${pad2(hkt.getUTCMinutes())}`;
}

/** "2026-12-26" style date from an ISO timestamp or date string (Hong Kong calendar day). */
export function formatHktDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "—";
  const hkt = new Date(ms + 8 * 3600 * 1000);
  return `${hkt.getUTCFullYear()}-${pad2(hkt.getUTCMonth() + 1)}-${pad2(hkt.getUTCDate())}`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
