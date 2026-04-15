# Vercel Scanner App

This version keeps your app as a static HTML frontend and adds a Vercel Function at `/api/runs` for reading and writing run metrics to Postgres.

## Files

- `index.html` - frontend UI, now saving completed runs and loading recent runs
- `api/runs.mjs` - Vercel serverless function for GET/POST run metrics
- `sql/schema.sql` - database schema
- `vercel.json` - routes `/` to `index.html`
- `package.json` - runtime dependency for Postgres access

## Local test

```bash
npm install
vercel dev
```

## Required environment variable

- `DATABASE_URL`
