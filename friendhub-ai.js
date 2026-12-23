// Shared Firebase AI Logic setup for FriendHub.
// Replace the public reCAPTCHA v3 site key below with the key registered
// for this Firebase Web app in Firebase App Check. This is not a secret.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { initializeAppCheck, ReCaptchaV3Provider } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app-check.js";
import { getAI, getGenerativeModel, GoogleAIBackend } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-ai.js";

const firebaseConfig = {
  apiKey: "AIzaSyAGq-OE8k2tfF0xIQHMYWIfAQ4JVS69gKs",
  authDomain: "friendhub-9f934.firebaseapp.com",
  projectId: "friendhub-9f934",
  storageBucket: "friendhub-9f934.firebasestorage.app",
  messagingSenderId: "97544296104",
  appId: "1:97544296104:web:d7f7d27e86f1af748e949d"
};
const RECAPTCHA_V3_SITE_KEY = "REPLACE_WITH_YOUR_RECAPTCHA_V3_SITE_KEY";
const app = initializeApp(firebaseConfig, "friendhub-ai");
let appCheckReady = false;

function ensureAppCheck() {
  if (appCheckReady) return;
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }
  initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider(RECAPTCHA_V3_SITE_KEY),
    isTokenAutoRefreshEnabled: true
  });
  appCheckReady = true;
}

export function getFriendHubModel(systemInstruction) {
  if (RECAPTCHA_V3_SITE_KEY.startsWith("REPLACE_") && !["localhost", "127.0.0.1"].includes(location.hostname)) {
    throw new Error("FriendHub AI needs its reCAPTCHA v3 site key. Add it in friendhub-ai.js after registering the site in Firebase App Check.");
  }
  ensureAppCheck();
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  return getGenerativeModel(ai, {
    model: "gemini-3.5-flash-lite",
    systemInstruction,
    generationConfig: { temperature: 0.85, maxOutputTokens: 700 }
  });
}

export async function askFriendHubAI(prompt, history = [], systemInstruction = "You are FriendHub AI, a friendly and helpful community assistant. Be concise, kind, safe, and transparent that you are an AI.") {
  const model = getFriendHubModel(systemInstruction);
  const chat = model.startChat({
    history: history.slice(-20).map(item => ({
      role: item.role === "assistant" || item.role === "model" ? "model" : "user",
      parts: [{ text: String(item.text || "").slice(0, 3000) }]
    }))
  });
  const result = await chat.sendMessage(String(prompt).slice(0, 3000));
  return result.response.text().trim();
}
