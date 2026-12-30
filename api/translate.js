// Kapampangan → English translation API for Vercel
const dictionary = require("./dict.json");

// Strip punctuation and lowercase for lookup
function lookup(word) {
  const clean = word.toLowerCase().replace(/[.,!?;:"'()\-–—]/g, "");
  if (!clean) return null;
  return dictionary[clean] || null;
}

export const config = {
  api: { bodyParser: true },
};

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST required" });
  }

  const { text } = req.body || {};
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Missing 'text'" });
  }

  // 1) Whole-phrase lookup
  const whole = lookup(text);
  if (whole) {
    return res.status(200).json({ translatedText: whole });
  }

  // 2) Word-by-word: translate every word we know, keep the rest as-is
  const words = text.split(/\s+/);
  const parts = words.map((w) => lookup(w) || w);
  const anyFound = words.some((w) => lookup(w));

  if (anyFound) {
    res.status(200).json({ translatedText: parts.join(" ") });
  } else {
    // 3) Nothing found at all
    res.status(200).json({
      translatedText: `🗣️ ${text} (not in dictionary)`,
    });
  }
}
