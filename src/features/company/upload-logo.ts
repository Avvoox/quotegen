"use server";

import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/session";
import { ok, fail, type ActionResult } from "@/lib/action-result";

/**
 * LOGO UPLOAD APPROACH
 * --------------------
 * For the MVP / dev we write the file to /public/uploads and return a public
 * path ("/uploads/<id>.<ext>"). This keeps things zero-config locally.
 *
 * NOTE: the local-disk approach does NOT work on serverless hosts like Vercel
 * (read-only filesystem, ephemeral instances). Before deploying, swap the
 * marked block below for a cloud uploader — Supabase Storage or S3 — which
 * returns a public URL. The rest of the app only depends on Company.logoUrl
 * being a URL string, so nothing else changes.
 */

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "image/svg+xml"]);
const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

export async function uploadLogo(formData: FormData): Promise<ActionResult<{ url: string }>> {
  await requireUser(); // ownership/auth gate

  const file = formData.get("logo");
  if (!(file instanceof File) || file.size === 0) return fail("No file provided");
  if (file.size > MAX_BYTES) return fail("File too large (max 2 MB)");
  if (!ALLOWED.has(file.type)) return fail("Unsupported file type");

  const bytes = Buffer.from(await file.arrayBuffer());
  const filename = `${randomUUID()}.${EXT[file.type]}`;

  // ----- DEV: local disk. Replace this block with S3/Supabase in production. -----
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), bytes);
  const url = `/uploads/${filename}`;
  // ------------------------------------------------------------------------------

  return ok({ url });
}
