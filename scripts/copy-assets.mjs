import { copyFileSync, cpSync, mkdirSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });
for (const [source, target] of [['src/index.html', 'dist/index.html'], ['src/styles/base.css', 'dist/base.css'], ['src/styles/refresh.css', 'dist/refresh.css']]) copyFileSync(source, target);
