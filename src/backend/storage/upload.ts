import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

/**
 * Stores a product image and returns its public URL.
 * Production: Cloudinary (signed REST upload, no SDK). Development without Cloudinary: public/uploads.
 */
export async function uploadImage(file: File) {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Only JPG, PNG, WebP or AVIF images are allowed");
  if (file.size > MAX_BYTES) throw new Error("Images must be under 5 MB");

  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: apiSecret } = process.env;
  const missing = Object.entries({ CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: apiSecret })
    .filter(([, v]) => !v)
    .map(([k]) => k);

  if (!missing.length) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = "ifoot/products";
    const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest("hex");
    const body = new FormData();
    body.set("file", file);
    body.set("folder", folder);
    body.set("timestamp", timestamp);
    body.set("api_key", key!);
    body.set("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
    const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
    // Cloudinary's message says what's wrong ("Invalid Signature", "Invalid api_key", unknown cloud name)
    if (!res.ok || !json.secure_url) throw new Error(`Image upload failed (${res.status}): ${json.error?.message ?? "no URL returned"}`);
    return json.secure_url;
  }

  // public/uploads is local-dev only: a serverless filesystem (Vercel) is read-only and not persistent
  if (process.env.NODE_ENV === "production") {
    throw new Error(`Image storage is not configured. Missing: ${missing.join(", ")}`);
  }
  if (missing.length < 3) console.warn(`[upload] Cloudinary partly configured (missing ${missing.join(", ")}); saving to public/uploads instead`);
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
