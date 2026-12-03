# Bates

The interface and demo behaviour are written in TypeScript in `src/app.ts`. Styles are in `src/styles` and images are in `public`. Browsers run the JavaScript compiled from TypeScript.

Run `npm ci` once, then `npm start` and visit http://localhost:4173. Restart the server after changing source to rebuild it. The app stores simulated activity locally; no real payments or messages are submitted. Reset demo data from Profile → Reset demo data.

For Vercel, import the repository with its root directory set to the repository root. `vercel.json` runs `npm ci` and `npm run build`, then publishes `dist`. The build validates the entry point and required images. GitHub Actions builds the same output and audits dependencies on pushes and pull requests.
