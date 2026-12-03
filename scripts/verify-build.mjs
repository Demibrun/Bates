import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const required = ['index.html', 'app.js', 'base.css', 'refresh.css', 'logo.png', 'wordmark.png'];
for (const region of ['us', 'ca', 'au', 'eu', 'gb', 'nz', 'ch']) required.push(`flags/${region}.svg`);
const source = readFileSync('src/app.ts', 'utf8');
const slugBlock = source.match(/const slugs:[\s\S]*?=\s*\{([^}]+)\}/)?.[1];
if (!slugBlock) throw new Error('Could not find the gift-card image list');
for (const [, slug] of slugBlock.matchAll(/:\s*'([^']+)'/g)) required.push(`icons/${slug}.svg`);
if (required.length < 20) throw new Error('Gift-card image list is incomplete');
for (const name of required) {
  const file = join('dist', name);
  if (!statSync(file).isFile() || statSync(file).size === 0) throw new Error(`Missing or empty deployment file: ${file}`);
}
const html = readFileSync('dist/index.html', 'utf8');
for (const ref of ['id="root"', 'app.js', 'base.css', 'refresh.css', 'launch-screen']) {
  if (!html.includes(ref)) throw new Error(`Deployment entry point is missing ${ref}`);
}
console.log(`Verified ${required.length} deployment files and the application entry point.`);
