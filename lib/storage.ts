import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { FILE_TTL_MS } from "./constants";

/**
 * Temporary on-disk storage for converted images. Files are written to the OS
 * temp dir and auto-deleted after 24 hours. No cloud storage in the MVP.
 */

const ROOT = path.join(os.tmpdir(), "image-converter");
export const UPLOAD_DIR = path.join(ROOT, "uploads");
export const OUTPUT_DIR = path.join(ROOT, "outputs");

let ensured = false;

async function ensureDirs(): Promise<void> {
  if (ensured) return;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  ensured = true;
}

/** A short, filesystem-safe id used as the storage key for an output file. */
export function newId(): string {
  return randomUUID();
}

/** Persist a converted image buffer and return nothing (id is the caller's). */
export async function saveOutput(
  id: string,
  ext: string,
  data: Buffer
): Promise<string> {
  await ensureDirs();
  const filePath = path.join(OUTPUT_DIR, `${id}.${ext}`);
  await fs.writeFile(filePath, data);
  return filePath;
}

/** Resolve the on-disk path for a stored output id, or null if missing. */
export async function resolveOutput(
  id: string
): Promise<{ path: string; ext: string } | null> {
  // Guard against traversal: ids are UUIDs, reject anything else.
  if (!/^[a-f0-9-]{36}$/i.test(id)) return null;
  await ensureDirs();
  const entries = await fs.readdir(OUTPUT_DIR);
  const match = entries.find((name) => name.startsWith(`${id}.`));
  if (!match) return null;
  return {
    path: path.join(OUTPUT_DIR, match),
    ext: match.slice(match.lastIndexOf(".") + 1),
  };
}

/**
 * Delete output and upload files older than the TTL. Called opportunistically
 * from API routes so no external cron is required for the MVP.
 */
let lastCleanup = 0;
export async function cleanupExpired(force = false): Promise<void> {
  const now = Date.now();
  // Throttle: run at most once every 10 minutes per process unless forced.
  if (!force && now - lastCleanup < 10 * 60 * 1000) return;
  lastCleanup = now;

  await ensureDirs();
  for (const dir of [UPLOAD_DIR, OUTPUT_DIR]) {
    let entries: string[];
    try {
      entries = await fs.readdir(dir);
    } catch {
      continue;
    }
    await Promise.all(
      entries.map(async (name) => {
        const filePath = path.join(dir, name);
        try {
          const stat = await fs.stat(filePath);
          if (now - stat.mtimeMs > FILE_TTL_MS) {
            await fs.unlink(filePath);
          }
        } catch {
          // Ignore files that vanished or can't be stat-ed.
        }
      })
    );
  }
}
