# Glimpse — Document Summary Assistant

Upload a PDF or image, get an AI summary with key terms. No build step, no framework — one HTML file and one backend function.

## How it works
- **PDF text**: extracted entirely in the browser using `pdf.js` (loaded from a CDN in `index.html`). Nothing is uploaded to a server just to read text out of a PDF.
- **Images**: sent straight to Gemini as base64 — Gemini reads the image directly (no separate OCR step needed).
- **Summarization**: `api/summarize.js`, a single Vercel serverless function, calls Gemini and returns `{ summary, keyTerms }`.
- **Fallback**: if the AI call fails for a PDF, the page falls back to a simple local extractive summarizer (no API needed) so the app still works offline of Gemini. Images have no fallback since they need vision to read.
- **History**: saved in `localStorage`, nothing leaves the browser except the actual document text/image sent for summarization.

## Setup
1. Get a free Gemini API key: https://aistudio.google.com/apikey
2. You only need this one key — no `npm install` required to just view the page (`index.html` works by itself for the UI). To test the AI part locally you need the Vercel CLI:
   ```
   npm i -g vercel
   vercel dev
   ```
   Then set the key when prompted, or create `.env` from `.env.example` and paste it in.
3. Open the local URL Vercel gives you and try uploading a file.

## Deploy (Vercel — free)
1. Push this folder to a public GitHub repo (branch: `main`).
2. Go to https://vercel.com → New Project → import the repo. Vercel auto-detects the `api/` folder as serverless functions — no config needed.
3. In Project Settings → Environment Variables, add `GEMINI_API_KEY`.
4. Deploy. You'll get a live URL.

## Approach (write-up, ~150 words)
The app is a single static HTML page plus one serverless function, chosen to minimize moving parts for an 8-hour project. PDF text extraction happens client-side with `pdf.js`, so the server never touches the raw file for PDFs — only the extracted text is sent for summarization. Images are sent directly to Gemini's multimodal endpoint as base64, which reads them without a separate OCR pipeline. The one backend file, `api/summarize.js`, exists solely to keep the Gemini API key off the client and to return structured JSON (a summary plus key terms) using Gemini's response schema feature, so the frontend never has to parse free-form text. If the AI call fails for a PDF, the page quietly falls back to a local extractive summarizer so the core feature still works without an API key. History is kept in `localStorage` for convenience, with no backend storage at all.

## Notes
- Max file size: 20MB (checked in the browser before upload).
- Supported types: PDF, PNG, JPG.
