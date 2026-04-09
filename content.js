const STORAGE_KEY = "gwtSettings";
const SITE_APPROVALS_KEY = "gwtSiteApprovals";
const STYLE_ID = "gwt-theme-style";

const DEFAULT_SETTINGS = {
  enabled: true,
  themeId: "bedroom-setup",
  customImageUrl: "",
  backgroundImageUrl: "https://i.imgur.com/RbXdpcx.gif",
  blurAmount: 0,
  brightnessAmount: 0,
  inputSize: 0,
  headSize: 50
};

const DEFAULT_APPROVED_SITES = [
  "https://www.omgkids.com",
  "https://chats.design",
  "https://www.kidsteenchat.com",
  "https://the-forest-chat.chat",
  "https://www.chat-avenue.com",
  "https://www.koolkidschat.com",
  "https://www.cafechat.com",
  "https://galaxycafe.space",
  "https://alloteens.org",
  "https://moonwave.online",
  "https://www.topatalk.com",
  "https://chat-cafe.net",
  "https://musicvibe.io",
  "https://chatzap.org",
  "https://drawspace.online",
  "https://www.kidschat.net"
];

const DEFAULT_SITE_APPROVALS = Object.fromEntries(
  DEFAULT_APPROVED_SITES.map((origin) => [origin, true])
);

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function sanitizeImageUrl(url) {
  const value = (url || "").trim();
  if (!value) {
    return "";
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch (_error) {
    return "";
  }

  return "";
}

function sanitizeOrigin(value) {
  const raw = (value || "").trim();
  if (!raw) {
    return "";
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.origin;
    }
  } catch (_error) {
    return "";
  }

  return "";
}

function normalizeSiteApprovals(raw) {
  const normalized = {};

  if (Array.isArray(raw)) {
    for (const item of raw) {
      const origin = sanitizeOrigin(item);
      if (origin) {
        normalized[origin] = true;
      }
    }
  } else if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw)) {
      const origin = sanitizeOrigin(key);
      if (origin) {
        normalized[origin] = value === true;
      }
    }
  }

  if (Object.keys(normalized).length === 0) {
    return { ...DEFAULT_SITE_APPROVALS };
  }

  return normalized;
}

function isCurrentSiteApproved(rawSiteApprovals) {
  const siteApprovals = normalizeSiteApprovals(rawSiteApprovals);
  const currentOrigin = sanitizeOrigin(window.location.href);

  if (!currentOrigin) {
    return false;
  }

  return siteApprovals[currentOrigin] === true;
}

function normalizeSettings(raw) {
  const source = raw || {};
  const image = sanitizeImageUrl(
    source.backgroundImageUrl || source.customImageUrl || DEFAULT_SETTINGS.backgroundImageUrl
  );

  return {
    enabled: source.enabled !== false,
    backgroundImageUrl: image || DEFAULT_SETTINGS.backgroundImageUrl,
    blurAmount: clamp(toNumber(source.blurAmount, DEFAULT_SETTINGS.blurAmount), -5, 20),
    brightnessAmount: clamp(
      toNumber(source.brightnessAmount, DEFAULT_SETTINGS.brightnessAmount),
      -1,
      1
    ),
    inputSize: clamp(toNumber(source.inputSize, DEFAULT_SETTINGS.inputSize), 0, 20),
    headSize: clamp(toNumber(source.headSize, DEFAULT_SETTINGS.headSize), 45, 100)
  };
}

function cssSafeUrl(url) {
  return url.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function buildCss(settings) {
  const logsBlur = Math.max(0, settings.blurAmount + 5);
  const panelsBlur = Math.max(0, settings.blurAmount + 10);
  const logsBrightness = settings.brightnessAmount + 0.9;
  const panelsBrightness = settings.brightnessAmount + 0.4;

  return `
body {
  background-image: url("${cssSafeUrl(settings.backgroundImageUrl)}") !important;
  background-color: transparent !important;
  object-fit: contain !important;
  background-position: center !important;
  background-size: cover !important;
  background-repeat: no-repeat !important;
}

#chat_head {
  height: calc(${settings.headSize}px) !important;
}

#wrap_footer {
  height: 50px !important;
}

#main_input {
  height: calc(5vh + ${settings.inputSize}px) !important;
}

#warp_show_chat {
  height: calc(95dvh - ${settings.inputSize}px - ${settings.headSize}px) !important;
}

div[id^="top_chat_container"] {
  padding: 0 !important;
}

ul[id^="chat_logs_container"] {
  backdrop-filter: blur(${logsBlur}px) brightness(${logsBrightness});
  -webkit-backdrop-filter: blur(${logsBlur}px) brightness(${logsBrightness});
  transform: translate3d(0, 0, 0);
}

#chat_head,
#panel_head,
#chat_right,
#main_input,
.bfoot,
#chat_left,
div[id*="_menu"],
#private_center,
#small_modal_in,
.back_modal,
.back_box,
div[id^="disabled_content"],
div[id^="my_menu"] {
  transform: translate3d(0, 0, 0);
  backdrop-filter: blur(${panelsBlur}px) brightness(${panelsBrightness});
  -webkit-backdrop-filter: blur(${panelsBlur}px) brightness(${panelsBrightness});
  border: none;
}

#content,
#message_content {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0 12px;
  float: left;
  font-size: 16px;
  border-radius: 100px;
}

div[class^="td_input"] {
  padding: 8px 3px;
}

.topic_log {
  background-color: rgba(0, 0, 0, 0.5);
}

.back_menu,
#small_modal_in,
.back_modal,
.back_box {
  background-color: rgba(0, 0, 0, 0.2);
}

#my_menu,
div[class*="bselected"],
div[class*="selectboxit"],
.selectboxit-container .selectboxit,
.selectboxit-btn.selectboxit-enabled:hover,
.cquote {
  background-color: rgba(0, 0, 0, 0.33) !important;
}

#main_input,
#disabled_content,
#main_load_content {
  height: 5vh;
}

#container_input,
#main_disabled,
#main_load {
  padding: 0;
}

input,
textarea,
.post_input_container {
  transform: translate3d(0, 0, 0);
  background: transparent;
}

input {
  border: 1px solid #fff !important;
}

.input_item,
input,
cdate sub_chat,
.sub_chat,
.sub_priv,
.menui,
p.list_mood {
  color: white;
}

.back_input {
  border-top: 0;
}

::-webkit-scrollbar {
  width: 0;
}

.back_chat,
.back_panel,
.back_input,
#chat_head,
.bhead,
.backglob,
.bfoot,
button,
div[id*="_menu"],
#private_center,
.back_ptop,
.back_priv {
  color: white;
  background: rgba(0, 0, 0, 0);
}
`;
}

function upsertStyle(cssText) {
  const root = document.head || document.documentElement;
  if (!root) {
    return;
  }

  let styleEl = document.getElementById(STYLE_ID);

  if (!cssText) {
    if (styleEl) {
      styleEl.remove();
    }
    return;
  }

  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = STYLE_ID;
    root.appendChild(styleEl);
  }

  styleEl.textContent = cssText;
}

let currentSettings = { ...DEFAULT_SETTINGS };
let currentSiteApprovals = { ...DEFAULT_SITE_APPROVALS };

function applyCurrentState() {
  const settings = normalizeSettings(currentSettings);

  if (!settings.enabled || !isCurrentSiteApproved(currentSiteApprovals)) {
    upsertStyle("");
    return;
  }

  upsertStyle(buildCss(settings));
}

function loadAndApplySettings() {
  chrome.storage.local.get([STORAGE_KEY, SITE_APPROVALS_KEY], (result) => {
    currentSettings = result[STORAGE_KEY] || DEFAULT_SETTINGS;
    currentSiteApprovals = result[SITE_APPROVALS_KEY] || DEFAULT_SITE_APPROVALS;
    applyCurrentState();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadAndApplySettings, { once: true });
} else {
  loadAndApplySettings();
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") {
    return;
  }

  let needsApply = false;

  if (changes[STORAGE_KEY]) {
    currentSettings = changes[STORAGE_KEY].newValue || DEFAULT_SETTINGS;
    needsApply = true;
  }

  if (changes[SITE_APPROVALS_KEY]) {
    currentSiteApprovals = changes[SITE_APPROVALS_KEY].newValue || DEFAULT_SITE_APPROVALS;
    needsApply = true;
  }

  if (needsApply) {
    applyCurrentState();
  }
});

chrome.runtime.onMessage.addListener((message) => {
  if (!message) {
    return;
  }

  if (message.type === "GWT_APPLY_SETTINGS") {
    currentSettings = message.settings || DEFAULT_SETTINGS;
    applyCurrentState();
    return;
  }

  if (message.type === "GWT_APPLY_STATE") {
    currentSettings = message.settings || DEFAULT_SETTINGS;
    currentSiteApprovals = message.siteApprovals || currentSiteApprovals;
    applyCurrentState();
    return;
  }

  if (message.type === "GWT_APPLY_SITE_APPROVALS") {
    currentSiteApprovals = message.siteApprovals || currentSiteApprovals;
    applyCurrentState();
  }
});
