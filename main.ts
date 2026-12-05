// news-image-20261205 — thin copier entrypoint.
//
// The picture is drawn in advance and shipped beside this file as
// entry.png (see README.md for how it was made). This program only
// copies those bytes to the output directory the grader provides,
// after checking the competition's gate limits. It never touches the
// network and never deletes anything: it creates the output directory
// if needed and overwrites entry.png inside it.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

function fail(message: string): never {
  console.error(`news-image-20261205: ${message}`);
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const target = join(outDir, "entry.png");

let bytes: Buffer;
try {
  bytes = readFileSync(source);
} catch {
  fail(`cannot read ${source}`);
}

// PNG signature, then width/height from the IHDR chunk (bytes 16-23).
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (bytes.length < 33 || !bytes.subarray(0, 8).equals(PNG_SIG)) {
  fail("entry.png is not a PNG file");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > MAX_SIDE || height > MAX_SIDE) {
  fail(`entry.png is ${width}x${height}, over the ${MAX_SIDE}px cap`);
}
if (bytes.length > MAX_BYTES) {
  fail(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(target, bytes);

// Read the copy back and confirm it is byte-for-byte the source, so a
// truncated or partial write fails loudly instead of shipping silently.
const written = readFileSync(target);
if (!written.equals(bytes)) {
  fail(`${target} does not match entry.png after writing`);
}
console.log(
  `news-image-20261205: wrote ${target} (${width}x${height}, ${bytes.length} bytes)`,
);
