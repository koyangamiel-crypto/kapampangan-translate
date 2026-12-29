import type { NextApiRequest, NextApiResponse } from "next";

// Load the dictionary
import dictionary from "./dict.json";

// Helper: case‑insensitive lookup
function translateWord(word: string): string | undefined {
  const key = word.toLowerCase();
  return dictionary[key];
}

type RequestBody = {
  text: string;
  source: string; // e.g. "pam"
  target: string; // e.g. "en"
};

export const config = {
  api: { bodyParser: true }, // needed for JSON body
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST required" });
  }

  const { text, source, target } = req.body as RequestBody;
  if (!text) {
    return res.status(400).json({ error: "Missing 'text'" });
  }

  // ── Wire the dictionary lookup ──
  const translation = translateWord(text);
  if (translation) {
    res.status(200).json({ translatedText: translation });
  } else {
    // Fallback: echo the original text with a prefix indicating not found
    res.status(200).json({
      translatedText: `🗣️ ${text} (not in dictionary)`,
    });
  }
  // ───────────────────────────────────────────────────────────────────────
}
