// Entry program for news-image-20261203: copies the built front page
// (entry.png, 1024x1024, "The World in One Page — Thursday, 3 December 2026")
// into the output directory the grader reads.
// Node 22, standard library only; no network, no environment reads.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");
const dest = join(outDir, "entry.png");

// Read the file once; the entry image must exist, start with the PNG magic
// bytes, and be exactly 1024x1024 (IHDR width/height live at bytes 16-24).
const bytes = readFileSync(src);
const header = bytes.subarray(0, 8);
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!header.equals(pngMagic)) {
  throw new Error("entry.png is not a PNG file: " + src);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024: ${src}`);
}
// The bounty caps the entry at 1 MiB; refuse anything larger outright.
const sourceBytes = statSync(src).size;
if (sourceBytes > 1024 * 1024) {
  throw new Error(`entry.png is ${sourceBytes} bytes, over the 1 MiB cap: ${src}`);
}
mkdirSync(outDir, { recursive: true });
copyFileSync(src, dest);
const copiedBytes = statSync(dest).size;
if (copiedBytes !== sourceBytes) {
  throw new Error(
    `entry.png copy size mismatch: expected ${sourceBytes} bytes, got ${copiedBytes}`,
  );
}
console.log(`entry.png copied to ${dest} (${copiedBytes} bytes)`);
