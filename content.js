// content.js – Kapampangan → Vercel dictionary override for Google Translate
// v1.2: startup log, continuous enforcement, direct-fetch fallback
const VERSION = "1.2";

let ourText = null;        // translation from our Vercel API
let lastSent = "";         // last source text sent to API
let pendingTimer = null;   // debounce timer
let enforceTimer = null;   // interval that keeps our text on screen

console.log(`[Kapampangan ext] v${VERSION} loaded on ${location.host}`);

// ── DOM helpers (verified against current Google Translate UI) ──────────
function getSourceBox() {
  return document.querySelector('textarea[aria-label="Source text"]');
}

function isKapampanganSource() {
  try {
    if (new URL(location.href).searchParams.get("sl") === "pam") return true;
  } catch (e) {}
  return !!document.querySelector(
    'button[data-language-code="pam"].VfPpkd-AznF2e-OWXEXe-auswjd'
  );
}

function setResult(text) {
  document.querySelectorAll("span.ryNqvb").forEach((el) => {
    if (el.textContent !== text) el.textContent = text;
  });
  document.querySelectorAll("div.eDXd3b").forEach((el) => {
    if (el.textContent !== text) el.textContent = text;
  });
  document.querySelectorAll('textarea[jsname="YPqjbf"]').forEach((el) => {
    if (el.value !== text) el.value = text;
  });
}

// Google re-renders its own result AFTER ours — keep re-applying ours
// as long as the source text still matches what we translated.
function ensureEnforce() {
  if (enforceTimer) return;
  enforceTimer = setInterval(() => {
    if (!ourText) return;
    if (!isKapampanganSource()) {
      ourText = null;
      lastSent = "";
      return;
    }
    const box = getSourceBox();
    if (!box || !box.value.trim()) {
      ourText = null;
      lastSent = "";
      return;
    }
    if (box.value.trim() === lastSent) setResult(ourText);
  }, 350);
}

// ── Translation request (background service worker → Vercel API) ───────
function requestTranslation(text) {
  console.log("[Kapampangan ext] → sending:", JSON.stringify(text));
  chrome.runtime.sendMessage(
    { action: "translate", text, source: "pam", target: "en" },
    (response) => {
      if (chrome.runtime.lastError) {
        console.error(
          "[Kapampangan ext] messaging failed:",
          chrome.runtime.lastError.message,
          "— trying direct fetch"
        );
        directFetch(text);
        return;
      }
      console.log("[Kapampangan ext] ← response:", response);
      if (response && response.translatedText) {
        ourText = response.translatedText;
        setResult(ourText);
        ensureEnforce();
      }
    }
  );
}

// Fallback: if the background worker is unreachable, call the API directly
function directFetch(text) {
  fetch("https://kamptranslate.vercel.app/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, source: "pam", target: "en" }),
  })
    .then((r) => r.json())
    .then((data) => {
      console.log("[Kapampangan ext] ← direct response:", data);
      if (data.translatedText) {
        ourText = data.translatedText;
        setResult(ourText);
        ensureEnforce();
      }
    })
    .catch((e) => console.error("[Kapampangan ext] direct fetch failed:", e));
}

// ── Trigger: URL has ?sl=pam and source box has text ───────────────────
function check() {
  if (!isKapampanganSource()) return;
  const box = getSourceBox();
  if (!box) return;
  const text = box.value.trim();
  if (!text || text === lastSent) return;
  lastSent = text;
  clearTimeout(pendingTimer);
  pendingTimer = setTimeout(() => requestTranslation(text), 400);
}

const observer = new MutationObserver(() => check());
observer.observe(document.body, { childList: true, subtree: true });

document.addEventListener(
  "input",
  (e) => {
    if (e.target && e.target.tagName === "TEXTAREA") check();
  },
  true
);

// Cover a page that already has ?sl=pam&text=... on load
setTimeout(check, 800);
