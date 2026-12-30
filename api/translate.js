// Kapampangan → English translation API for Vercel
const dictionary = require("./dict.json");

// Helper: case-insensitive lookup
function translateWord(word) {
  const key = word.toLowerCase();
  return dictionary[key];
}

export const config = {
  api: { bodyParser: true },
};

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST required" });
  }

  const { text, source, target } = req.body || {};
  if (!text) {
    return res.status(400).json({ error: "Missing 'text'" });
  }

  // Dictionary lookup
  const translation = translateWord(text);
  if (translation) {
    res.status(200).json({ translatedText: translation });
  } else {
    res.status(200).json({
      translatedText: `🗣️ ${text} (not in dictionary)`,
    });
  }
}
