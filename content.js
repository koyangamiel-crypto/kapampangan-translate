// content.js – runs inside google.com/translate page
// Overrides Google's result with your Vercel dictionary when source = Kapampangan (pam).

let ourText = null;        // translation from our Vercel API to enforce
let enforceUntil = 0;      // keep enforcing until this timestamp
let enforceTimer = null;   // interval id
let lastSent = "";         // last source text we sent
let pendingTimer = null;   // debounce timer for input

// ── DOM helpers (verified against current Google Translate UI) ──────────
function getSourceBox() {
  // The source input is a textarea with aria-label="Source text"
  return document.querySelector('textarea[aria-label="Source text"]');
}

function isKapampanganSource() {
  // Most reliable: the URL carries ?sl=pam when Kapampangan is the source
  try {
    if (new URL(location.href).searchParams.get("sl") === "pam") return true;
  } catch (e) {}
  // Fallback: the selected source-language chip has data-language-code="pam"
  // and Google's "selected" state class (auswjd).
  const btn = document.querySelector(
    'button[data-language-code="pam"].VfPpkd-AznF2e-VfPpkd-AznF2e-OWXEXe-auswjd'
  );
  return !!btn;
}

function setResult(text) {
  // Visible translation span(s)
  document.querySelectorAll("span.ryNqvb").forEach((el) => {
    if (el.textContent !== text) el.textContent = text;
  });
  // Duplicate/hidden result divs
  document.querySelectorAll("div.eDXd3b").forEach((el) => {
    if (el.textContent !== text) el.textContent = text;
  });
  // Target textarea (editable result box)
  document.querySelectorAll('textarea[jsname="YPqjbf"]').forEach((el) => {
    if (el.value !== text) el.value = text;
  });
}

// Keep re-applying our text: Google re-renders its own result ~1-2s after
// typing, which would otherwise overwrite ours.
function scheduleEnforce() {
  enforceUntil = Date.now() + 8000;
  if (enforceTimer) return;
  enforceTimer = setInterval(() => {
    if (ourText && Date.now() < enforceUntil) {
      setResult(ourText);
    } else {
      clearInterval(enforceTimer);
      enforceTimer = null;
    }
  }, 300);
}

// ── Ask the background worker to call the Vercel API ────────────────────
function requestTranslation(text) {
  chrome.runtime.sendMessage(
    { action: "translate", text, source: "pam", target: "en" },
    (response) => {
      if (chrome.runtime.lastError) {
        console.error("[Kapampangan ext]", chrome.runtime.lastError.message);
        return;
      }
      if (response && response.translatedText) {
        ourText = response.translatedText;
        setResult(ourText);
        scheduleEnforce();
      }
    }
  );
}

function check() {
  if (!isKapampanganSource()) return;
  const box = getSourceBox();
  if (!box) return;
  const text = box.value.trim();
  if (!text || text === lastSent) return;
  lastSent = text;
  clearTimeout(pendingTimer);
  // Small debounce so we don't fire on every keystroke
  pendingTimer = setTimeout(() => requestTranslation(text), 400);
}

// ── Wiring ──────────────────────────────────────────────────────────────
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
