import { execFile } from 'node:child_process';
import { cp, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'public');
const output = resolve(root, 'dist');

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(path));
    else files.push(path);
  }
  return files;
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
await execFileAsync(process.execPath, [resolve(root, 'scripts/generate-cv.mjs'), output]);

const files = await filesUnder(output);
const htmlFiles = files.filter((file) => extname(file) === '.html');
const errors = [];

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const uniqueIds = new Set(ids);
  if (uniqueIds.size !== ids.length) errors.push(`${file}: duplicate HTML IDs`);

  for (const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const reference = match[1];
    if (/^(?:https?:|mailto:|tel:|data:|javascript:)/.test(reference)) continue;
    if (reference.startsWith('#')) {
      if (!uniqueIds.has(reference.slice(1))) errors.push(`${file}: missing fragment target ${reference}`);
      continue;
    }

    const pathname = reference.split(/[?#]/)[0];
    if (!pathname) continue;
    let target = reference.startsWith('/')
      ? resolve(output, `.${pathname}`)
      : resolve(dirname(file), pathname);
    if (pathname.endsWith('/')) target = resolve(target, 'index.html');
    if (!await exists(target)) errors.push(`${file}: missing local target ${reference}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Built ${files.length} files in dist and validated ${htmlFiles.length} HTML pages.`);
}
