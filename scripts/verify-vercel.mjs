import { readFileSync } from 'node:fs';

const raw = readFileSync('vercel.json', 'utf8');
let config;
try { config = JSON.parse(raw); }
catch (error) { throw new Error(`vercel.json is not valid JSON: ${error.message}`); }
if (config.framework !== null || config.installCommand !== 'npm ci' || config.buildCommand !== 'npm run build' || config.outputDirectory !== 'dist') {
  throw new Error('Vercel build settings do not match the project build.');
}
if (!Array.isArray(config.headers) || !config.headers.some(rule => rule.source === '/(.*)' && Array.isArray(rule.headers))) {
  throw new Error('Vercel security headers are missing.');
}
console.log('Vercel JSON and build settings verified.');
