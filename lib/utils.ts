import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind class names with conflict resolution. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Human-readable byte size, e.g. 5.6 MB. */
export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const k = 1024;
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), units.length - 1);
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(i === 0 ? 0 : decimals)} ${units[i]}`;
}

/** Percentage saved between an original and converted size, clamped to [0, 100]. */
export function savedPercent(original: number, converted: number): number {
  if (original <= 0) return 0;
  const pct = ((original - converted) / original) * 100;
  return Math.max(0, Math.round(pct));
}

/** Strip a file extension from a name: photo.jpg -> photo. */
export function stripExtension(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx > 0 ? name.slice(0, idx) : name;
}

/**
 * Sanitize a user-supplied filename: keep only safe characters and prevent
 * path traversal. Returns a base name without directory separators.
 */
export function sanitizeFilename(name: string): string {
  const base = name.replace(/[\\/]/g, "_").split(/[\\/]/).pop() ?? "file";
  const cleaned = base
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .replace(/^[._]+/, "")
    .slice(0, 200);
  return cleaned || "file";
}
