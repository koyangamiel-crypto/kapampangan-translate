// Kapampangan → English translation API for Vercel
// Dictionary: 15,000+ entries from kapampangan.vercel.app (Samson 2011)
const dictionary = require("./dict.json");

// Normalize: lowercase, strip diacritics, strip punctuation (matches dict keys)
function norm(s) {
  return s
    .normalize("NFD")
    .toLowerCase()
    .replace(/[̀-ͯ]/g, "")
    .replace(/[.,!?:;"'()[\]{}…]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function lookup(phrase) {
  const k = norm(phrase);
  if (!k) return null;
  return dictionary[k] || null;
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

  // 1) Whole-phrase lookup (handles multi-word entries too)
  const whole = lookup(text);
  if (whole) {
    return res.status(200).json({ translatedText: whole });
  }

  // 2) Word-by-word: translate every known word, keep the rest as-is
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
