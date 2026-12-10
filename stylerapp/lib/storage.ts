import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const RESULTS_DIR = path.join(process.cwd(), "public", "results");

/** Saves a result with a random filename and returns the filename. */
export async function saveResult(data: Buffer, ext = "jpg"): Promise<string> {
  await mkdir(RESULTS_DIR, { recursive: true });
  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  await writeFile(path.join(RESULTS_DIR, name), data);
  return name;
}

const SAFE_NAME = /^[a-f0-9]{24}\.(jpg|png)$/;

export async function readResult(name: string): Promise<Buffer | null> {
  if (!SAFE_NAME.test(name)) return null;
  try {
    return await readFile(path.join(RESULTS_DIR, name));
  } catch {
    return null;
  }
}
