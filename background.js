// background.js – service worker (Manifest V3)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action !== "translate") return false;

  const { text, source, target } = message;

  fetch("https://kamptranslate.vercel.app/api/translate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text, source, target }),
  })
    .then((res) => res.json())
    .then((data) => {
      sendResponse({ translatedText: data.translatedText });
    })
    .catch((err) => {
      console.error("Vercel fetch error:", err);
      sendResponse({ translatedText: `Error: ${err.message}` });
    });

  // Return true to keep the channel open for async sendResponse
  return true;
});
