# Kapampangan → Vercel Translate Extension

A simple Chrome/Edge V3 extension that intercepts Google Translate pages and sends Kapampangan (`pam`) text to your Vercel app (`kapampangan.vercel.app`) for translation.

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension metadata and permissions |
| `content.js` | Runs on `translate.google.com`; watches for language changes and forwards text |
| `background.js` | Receives messages, forwards them to your Vercel API, and sends the translation back |
| `README.md` | This file |

## How to load

1. Open Chrome/Edge and go to `chrome://extensions/` (or `edge://extensions/`).
2. Turn on **Developer mode** (toggle top‑right).
3. Click **“Load unpacked”** and select the `kamp_translate` folder.
4. Visit **https://translate.google.com/**.
5. Select **Kapampangan** (`pam`) as the source language.
6. Type or paste Kapampangan text – the extension will automatically send it to `https://kapampangan.vercel.app/api/translate` and display the translation returned by your Vercel API.

## Adding the Vercel API endpoint

Your Vercel project needs a POST endpoint that accepts JSON `{ text, source, target }` and returns `{ translatedText }`.

### Example (Next.js / Node.js)

Create `api/translate.js` (or `.ts`) inside your Vercel repo:

```js
export const config = {
  api: { bodyParser: true }, // needed for JSON body
};

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST required" });
  }

  const { text, source, target } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Missing 'text'" });
  }

  // ── Replace this stub with your real Kapampangan → English logic ──
  const translated = `🗣️ ${text}`; // <-- real translation goes here
  // ───────────────────────────────────────────────────────────────────────

  res.status(200).json({ translatedText: translated });
}
```

Deploy this to `kapampangan.vercel.app/api/translate` (or whichever path you choose). Then keep the URL in `manifest.json` and `background.js` matching that endpoint.

## Customising selectors

Google Translate’s DOM changes frequently. Open the page, open DevTools, and look for the element that displays the source language tag (usually a `<span lang="pam">` or similar). Adjust the `content.js` selector:

```js
const sourceOption = document.querySelector('span[lang="pam"]');
```

to whatever reliably identifies the Kapampangan option in the current UI.

## Privacy & rate‑limiting

- The extension only sends text that the user types into the Google Translate source textarea.
- You may add simple caching in `background.js` to avoid forwarding identical phrases repeatedly.
- If your Vercel API requires an auth token, add the header in the `fetch` call inside `background.js`.
