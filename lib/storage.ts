import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const PRIVATE_STORAGE_DIR = process.env.PRIVATE_STORAGE_DIR ?? "storage/private";

export async function savePrivateFile({
  bytes,
  extension,
}: {
  bytes: Buffer;
  extension: string;
}) {
  const key = `${new Date().getFullYear()}/${randomUUID()}.${extension}`;
  const fullPath = path.join(/* turbopackIgnore: true */ process.cwd(), PRIVATE_STORAGE_DIR, key);
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, bytes);
  return key;
}

export async function readPrivateFile(key: string) {
  const fullPath = path.join(/* turbopackIgnore: true */ process.cwd(), PRIVATE_STORAGE_DIR, key);
  return readFile(fullPath);
}
