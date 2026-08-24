# Glimpse - Document Summary Assistant

Glimpse is a web app where you upload a PDF or an image (like a scanned document) and it gives you back a short summary along with some key terms.

**Live app:** https://glimpse-document-summarizer.vercel.app

## What it does

- You can upload a PDF or an image (PNG/JPG). You can even upload more than one file at a time (up to 5) and it'll give you one combined summary for all of them.
- For PDFs, it reads the text directly from the file using pdf.js.
- For images, it runs OCR (using Tesseract.js) to pull the text out of the image first.
- Once it has the text, it sends it to Google's Gemini AI to generate the summary. You can pick short/medium/long length.
- The summary comes back formatted properly - with headings and bold words and bullet points, not just one big paragraph.
- It keeps a history of your past summaries (saved in your browser), and you can delete individual ones or clear everything.
- There's an export button to download the summary as a text file.
- If the AI part fails for some reason (like no internet or API issue), it falls back to a simple summary made without AI, so the app doesn't just break.

## Tech Stack

- Plain HTML, CSS and JavaScript for the frontend.
- Tailwind CSS (loaded from CDN) for styling.
- pdf.js for reading PDF text.
- Tesseract.js for OCR on images.
- marked.js + DOMPurify to safely show the formatted summary.
- Gemini API (gemini-3.6-flash) for the actual summarization, called through one small backend function so the API key isn't exposed in the browser.
- Hosted on Vercel.

## Files

```
index.html          -> the whole frontend, all in one file
api/summarize.js    -> the only backend file, talks to Gemini
.env.example        -> shows what env variable is needed
```

## How to run it yourself

1. Get a free Gemini API key from https://aistudio.google.com/apikey
2. Install Vercel CLI: `npm i -g vercel`
3. Run `vercel dev` inside the project folder and give it your API key when it asks (or put it in a `.env` file, see `.env.example`)
4. Open the link it gives you in the browser

## How I deployed it

1. Pushed the code to a public GitHub repo (main branch)
2. Went to vercel.com, imported the repo
3. Added my Gemini API key as an environment variable called GEMINI_API_KEY
4. Clicked deploy and got a live link

## Approach 

The frontend is a single HTML page that handles the upload, text extraction, and displaying the results. PDF text is read directly in the browser using pdf.js, and for images I used Tesseract.js to run OCR in the browser as well, so the server never has to handle the actual files. Large images are resized before OCR so it doesn't take too long to process. Once the text is extracted, it's sent to a small backend function that calls the Gemini API and keeps the API key hidden from the client. I asked Gemini to respond in a specific JSON format with a summary and a list of key terms, so the summary can be displayed properly with headings and bullet points instead of a plain paragraph. If the AI call fails for any reason, there's a basic fallback summarizer that still works without needing the API, so the app doesn't completely break. History is saved in localStorage, since a database wasn't needed for this.

## Known limits

- Max file size is 20MB per file, max 5 files at once
- OCR accuracy depends on how clear the scanned image is
- History and downloaded files only exist in your own browser, nothing is stored on a server
