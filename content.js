// content.js – runs inside google.com/translate page
// Detects Kapampangan (pam) as source/target language and forwards text to background.

const VERCEL_URL = "https://kapampangan.vercel.app/api/translate";

// Find the source textarea (Google Translate changes DOM structure often)
function getSourceTextarea() {
  return document.querySelector('textarea[aria-label="Source text"]');
}

// Find the target textarea (where translation appears)
function getTargetTextarea() {
  return document.querySelector('textarea[aria-label="Translation"]');
}

// Check if Kapampangan is selected as source language
function isKapampanganSelected() {
  // Google Translate may mark the language option with lang="pam" or data-language="pam"
  return (
    document.querySelector('[lang="pam"]') !== null ||
    document.querySelector('[data-language="pam"]') !== null ||
    document.querySelector('[aria-label*="Kapampangan"]') !== null
  );
}

let lastText = "";

// Observer callback
function checkAndTranslate() {
  if (!isKapampanganSelected()) return;

  const sourceTextarea = getSourceTextarea();
  if (!sourceTextarea) return;

  const text = sourceTextarea.value.trim();
  if (!text || text === lastText) return;
  lastText = text;

  // Send to background service worker
  chrome.runtime.sendMessage(
    { action: "translate", text, source: "pam", target: "en" },
    (response) => {
      if (chrome.runtime.lastError) {
        console.error("Extension error:", chrome.runtime.lastError.message);
        return;
      }
      if (response && response.translatedText) {
        const targetTextarea = getTargetTextarea();
        if (targetTextarea) {
          targetTextarea.value = response.translatedText;
          // Dispatch input event so Google Translate registers the change
          targetTextarea.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
    }
  );
}

// Observe DOM for language changes and text input
const observer = new MutationObserver((mutations) => {
  checkAndTranslate();
});

observer.observe(document.body, { childList: true, subtree: true });

// Also re-check when the user types in the source box
const sourceTextarea = getSourceTextarea();
if (sourceTextarea) {
  sourceTextarea.addEventListener("input", checkAndTranslate);
}
