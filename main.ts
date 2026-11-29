// Nine seconds before the deadline: entry program for make.fun's video-on-X bounty.
// The entry is the post on X; this program only hands its address to the grader by copying
// POST.json from the repository root to the output folder. Node 22, standard library only,
// no network, no clock, same bytes on every run.
//
// The video itself is built from film/timeline.html (frames) and film/capture.mjs (capture); see README.md.
//
// Locally: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`nine-seconds: ${message}`);
  process.exit(1);
}

let raw: Buffer;
try {
  raw = readFileSync(join(botDir, 'POST.json'));
} catch (err) {
  fail(`cannot read POST.json in ${botDir}: ${(err as Error).message}`);
}

// Sanity check before handing it over: a JSON object whose url looks like an X post.
let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString('utf8'));
} catch {
  fail('POST.json is not valid JSON');
}
const url = (parsed as { url?: unknown })?.url;
if (typeof url !== 'string' || !/^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/\d+$/.test(url)) {
  fail('POST.json url is not an https://x.com/<handle>/status/<id> address');
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'POST.json'), raw); // byte for byte, as the grader expects
