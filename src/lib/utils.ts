import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, isValid, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Validates that a URL uses a safe protocol (http, https, mailto, or relative path).
 * Prevents `javascript:` or unsafe URI injection in dynamic CMS links.
 */
export function sanitizeSafeUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:")
  ) {
    return trimmed;
  }
  return undefined;
}

/**
 * Validates standard email addresses (including multi-level domains like
 * @acpce.ac.in, dots, hyphens, and + aliases) in linear time while rejecting
 * unsafe URI delimiters and control characters.
 */
export function isValidEmail(email?: string | null): boolean {
  if (!email) return false;
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;

  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0 || atIndex !== trimmed.lastIndexOf("@")) return false;

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  if (local.length > 64 || domain.length < 3 || domain.length > 253) return false;
  if (
    /[\s<>?&#/\\,;:"'()]/.test(local) ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  ) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2) return false;
  const validLabels = labels.every(
    (label) =>
      label.length >= 1 &&
      label.length <= 63 &&
      /^[a-zA-Z0-9-]+$/.test(label) &&
      !label.startsWith("-") &&
      !label.endsWith("-")
  );
  return validLabels && labels[labels.length - 1].length >= 2;
}

/**
 * Validates a plain email address and builds a safe `mailto:` href,
 * stripping unexpected query parameters or control characters.
 */
export function buildSafeMailto(email?: string | null): string | undefined {
  if (!isValidEmail(email)) return undefined;
  return `mailto:${email!.trim()}`;
}

export const FIRST_COMMITTEE_START_YEAR = 2026;

export function formatAcademicYear(startYear: number): string {
  const nextShort = String((startYear + 1) % 100).padStart(2, "0");
  return `${startYear}-${nextShort}`;
}

/**
 * Returns the active academic session starting from 2026-27 onwards.
 * Academic sessions roll over in June (month index >= 5).
 */
export function getCurrentAcademicYear(now = new Date()): string {
  const startYear =
    now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1;
  return formatAcademicYear(Math.max(FIRST_COMMITTEE_START_YEAR, startYear));
}

/**
 * Extracts the starting 4-digit year from an academic year string like "2026-27".
 */
export function parseAcademicStartYear(value?: string | null): number | null {
  if (!value) return null;
  const match = /^(\d{4})-\d{2}$/.exec(value.trim());
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Builds an ordered list of committee academic years starting from 2026-27
 * through next academic session, plus any newer years already saved in data.
 */
export function buildCommitteeYears(
  existingYears: Array<string | undefined | null> = [],
  reference: string | Date = new Date()
): string[] {
  const refStart =
    typeof reference === "string"
      ? parseAcademicStartYear(reference) ?? FIRST_COMMITTEE_START_YEAR
      : reference.getMonth() >= 5
        ? reference.getFullYear()
        : reference.getFullYear() - 1;
  const currentStart = Math.max(FIRST_COMMITTEE_START_YEAR, refStart);
  const startYears = new Set<number>();

  for (let y = FIRST_COMMITTEE_START_YEAR; y <= currentStart + 1; y++) {
    startYears.add(y);
  }

  for (const raw of existingYears) {
    const parsed = parseAcademicStartYear(raw);
    if (parsed !== null && parsed >= FIRST_COMMITTEE_START_YEAR) {
      startYears.add(parsed);
    }
  }

  return Array.from(startYears)
    .sort((a, b) => a - b)
    .map(formatAcademicYear);
}

/**
 * Formats ISO date strings (e.g. "2026-03-15") into human-readable dates,
 * leaving non-ISO freeform strings (e.g. "2026", "Date TBA") intact.
 */
export function formatDisplayDate(
  dateStr?: string | null,
  endDateStr?: string | null,
  pattern = "MMM d, yyyy"
): string {
  if (!dateStr) return "Date TBA";
  const formatSingle = (val: string) => {
    const trimmed = val.trim();
    if (!/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed;
    const parsed = parseISO(trimmed);
    return isValid(parsed) ? format(parsed, pattern) : trimmed;
  };

  const startFormatted = formatSingle(dateStr);
  if (endDateStr && endDateStr.trim() && endDateStr.trim() !== dateStr.trim()) {
    return `${startFormatted} – ${formatSingle(endDateStr)}`;
  }
  return startFormatted;
}
