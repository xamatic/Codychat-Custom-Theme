const STORAGE_KEY = "gwtSettings";
const SITE_APPROVALS_KEY = "gwtSiteApprovals";

const THEMES = [
  { id: "bedroom-setup", label: "[Animated] Bedroom setup", url: "https://i.imgur.com/RbXdpcx.gif" },
  { id: "sleeping-gif", label: "[Animated] Sleeping GIF", url: "https://wallpaperaccess.com/full/2471364.gif" },
  { id: "modern-city-art", label: "[Animated] Modern city art", url: "https://i.pinimg.com/originals/34/d7/a3/34d7a3bbe7ab056f213e66c7182dd57e.gif" },
  { id: "worn-down-city", label: "[Animated] Worn down city", url: "https://i.imgur.com/q3Q6S94.gif" },
  { id: "lofi-train", label: "[Animated] Lofi train", url: "https://wallpaperaccess.com/full/2825711.gif" },
  { id: "windy-town", label: "[Animated] Windy Town", url: "https://images.squarespace-cdn.com/content/v1/6137845ccfa8877e18491837/1631129485130-CU9KCAO9LKHZIDFV5SCG/sean-lewis_toonorth_loop_1000px.gif" },
  { id: "raining-trainstop", label: "[Animated] Raining Trainstop", url: "https://i.imgur.com/dyhAUNB.gif" },
  { id: "raining-office", label: "[Animated] Raining office", url: "https://i.imgur.com/121TYOW.gif" },
  { id: "raining-bedroom", label: "[Animated] Raining Bedroom", url: "https://i.imgur.com/INFznE0.gif" },
  { id: "waterfall", label: "[Animated] Waterfall", url: "https://i.imgur.com/tAjLtsZ.gif" },
  { id: "window-look", label: "[Animated] Looking out window", url: "https://i.imgur.com/ON2V4Gr.gif" },
  { id: "coffee-shop", label: "[Animated] Coffee shop", url: "https://i.imgur.com/RgUGToM.gif" },
  { id: "beach-together", label: "[Animated] Together on the beach", url: "https://i.imgur.com/nMPxrQa.gif" },
  { id: "mario", label: "[Animated] Mario", url: "https://www.pixelstalk.net/wp-content/uploads/2016/06/Free-HD-Gif-Wallpapers-For-Desktop.gif" },
  { id: "nostalgia", label: "[Static] Together and nostalgia", url: "https://i.imgur.com/qd6Dv5g.jpeg" },
  { id: "rain-together", label: "[Static] Together in the rain", url: "https://i.imgur.com/4GvBBmC.jpeg" },
  { id: "moon-together", label: "[Static] Together with the moon", url: "https://i.imgur.com/Nh5Nwmf.jpeg" },
  { id: "birds-together", label: "[Static] Together with the birds", url: "https://i.imgur.com/s3KpX9N.jpeg" },
  { id: "custom", label: "Custom URL", url: "" }
];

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

const DEFAULT_SETTINGS = {
  enabled: true,
  themeId: THEMES[0].id,
  customImageUrl: "",
  backgroundImageUrl: THEMES[0].url,
  blurAmount: 0,
  brightnessAmount: 0,
  inputSize: 0,
  headSize: 50
};

const els = {
  enabled: document.getElementById("enabled"),
  themeSelect: document.getElementById("themeSelect"),
  customImageWrap: document.getElementById("customImageWrap"),
  customImageUrl: document.getElementById("customImageUrl"),
  blurAmount: document.getElementById("blurAmount"),
  brightnessAmount: document.getElementById("brightnessAmount"),
  inputSize: document.getElementById("inputSize"),
  headSize: document.getElementById("headSize"),
  blurOut: document.getElementById("blurOut"),
  brightnessOut: document.getElementById("brightnessOut"),
  inputOut: document.getElementById("inputOut"),
  headOut: document.getElementById("headOut"),
  saveBtn: document.getElementById("saveBtn"),
  resetBtn: document.getElementById("resetBtn"),
  addSiteBtn: document.getElementById("addSiteBtn"),
  currentSite: document.getElementById("currentSite"),
  approvedSitesList: document.getElementById("approvedSitesList"),
  status: document.getElementById("status")
};

let siteApprovals = { ...DEFAULT_SITE_APPROVALS };
let activeSiteOrigin = "";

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

function formatOriginHost(origin) {
  try {
    return new URL(origin).host;
  } catch (_error) {
    return origin;
  }
}

function getThemeUrl(themeId, customImageUrl) {
  if (themeId === "custom") {
    return sanitizeImageUrl(customImageUrl);
  }

  const match = THEMES.find((theme) => theme.id === themeId);
  return match ? match.url : DEFAULT_SETTINGS.backgroundImageUrl;
}

function normalizeSettings(raw) {
  const source = raw || {};
  const themeId = THEMES.some((theme) => theme.id === source.themeId)
    ? source.themeId
    : DEFAULT_SETTINGS.themeId;

  const customImageUrl = sanitizeImageUrl(source.customImageUrl || "");
  const backgroundImageUrl = sanitizeImageUrl(
    source.backgroundImageUrl || getThemeUrl(themeId, customImageUrl)
  );

  return {
    enabled: source.enabled !== false,
    themeId,
    customImageUrl,
    backgroundImageUrl: backgroundImageUrl || DEFAULT_SETTINGS.backgroundImageUrl,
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

function setStatus(message, isError) {
  els.status.textContent = message;
  els.status.classList.toggle("error", Boolean(isError));
}

function populateThemeDropdown() {
  for (const theme of THEMES) {
    const option = document.createElement("option");
    option.value = theme.id;
    option.textContent = theme.label;
    els.themeSelect.appendChild(option);
  }
}

function updateCustomVisibility() {
  const isCustom = els.themeSelect.value === "custom";
  els.customImageWrap.style.display = isCustom ? "block" : "none";
}

function updateSliderOutput() {
  els.blurOut.textContent = Number(els.blurAmount.value).toFixed(2);
  els.brightnessOut.textContent = Number(els.brightnessAmount.value).toFixed(2);
  els.inputOut.textContent = Number(els.inputSize.value).toFixed(2);
  els.headOut.textContent = Number(els.headSize.value).toFixed(2);
}

function updateCurrentSiteText() {
  if (activeSiteOrigin) {
    els.currentSite.textContent = `Current tab: ${activeSiteOrigin}`;
    els.addSiteBtn.disabled = false;
    return;
  }

  els.currentSite.textContent = "Current tab: open an http/https page to add it.";
  els.addSiteBtn.disabled = true;
}

function renderApprovedSites() {
  const origins = Object.keys(siteApprovals).sort((a, b) => a.localeCompare(b));
  els.approvedSitesList.textContent = "";

  if (!origins.length) {
    const empty = document.createElement("p");
    empty.className = "approved-empty";
    empty.textContent = "No sites yet. Use Add This Site.";
    els.approvedSitesList.appendChild(empty);
    return;
  }

  for (const origin of origins) {
    const row = document.createElement("label");
    row.className = "site-row";
    if (origin === activeSiteOrigin) {
      row.classList.add("active-site");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = siteApprovals[origin] === true;
    checkbox.dataset.origin = origin;
    checkbox.addEventListener("change", toggleSiteApproval);

    const textWrap = document.createElement("span");
    textWrap.className = "site-row-text";

    const hostText = document.createElement("strong");
    hostText.textContent = formatOriginHost(origin);

    const originText = document.createElement("small");
    originText.textContent = origin;

    textWrap.appendChild(hostText);
    textWrap.appendChild(originText);

    row.appendChild(checkbox);
    row.appendChild(textWrap);
    els.approvedSitesList.appendChild(row);
  }
}

function writeForm(settings) {
  els.enabled.checked = settings.enabled;
  els.themeSelect.value = settings.themeId;
  els.customImageUrl.value = settings.customImageUrl;
  els.blurAmount.value = String(settings.blurAmount);
  els.brightnessAmount.value = String(settings.brightnessAmount);
  els.inputSize.value = String(settings.inputSize);
  els.headSize.value = String(settings.headSize);
  updateCustomVisibility();
  updateSliderOutput();
}

function readForm() {
  const themeId = els.themeSelect.value;
  const customImageUrl = sanitizeImageUrl(els.customImageUrl.value);

  return normalizeSettings({
    enabled: els.enabled.checked,
    themeId,
    customImageUrl,
    backgroundImageUrl: getThemeUrl(themeId, customImageUrl),
    blurAmount: els.blurAmount.value,
    brightnessAmount: els.brightnessAmount.value,
    inputSize: els.inputSize.value,
    headSize: els.headSize.value
  });
}

async function persistSiteApprovals() {
  await storageSet({ [SITE_APPROVALS_KEY]: siteApprovals });
}

function storageGet(key) {
  return new Promise((resolve) => {
    chrome.storage.local.get(key, (result) => {
      resolve(result[key]);
    });
  });
}

function storageSet(payload) {
  return new Promise((resolve) => {
    chrome.storage.local.set(payload, () => resolve());
  });
}

function queryActiveTab() {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      resolve(tabs && tabs.length ? tabs[0] : null);
    });
  });
}

function getTabUrl(tab) {
  if (!tab) {
    return "";
  }

  if (typeof tab.url === "string" && tab.url) {
    return tab.url;
  }

  if (typeof tab.pendingUrl === "string" && tab.pendingUrl) {
    return tab.pendingUrl;
  }

  return "";
}

async function getActiveSiteOrigin() {
  const tab = await queryActiveTab();
  return sanitizeOrigin(getTabUrl(tab));
}

function sendMessageToTab(tabId, message) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, message, () => {
      resolve(chrome.runtime.lastError ? false : true);
    });
  });
}

async function applyToActiveTab(settings) {
  const tab = await queryActiveTab();

  if (!tab || typeof tab.id !== "number") {
    return false;
  }

  return sendMessageToTab(tab.id, {
    type: "GWT_APPLY_STATE",
    settings,
    siteApprovals
  });
}

async function addCurrentSiteToApprovals() {
  if (!activeSiteOrigin) {
    setStatus("Open an http/https tab, then try Add This Site.", true);
    return;
  }

  if (siteApprovals[activeSiteOrigin] === true) {
    setStatus("This site is already approved.", false);
    return;
  }

  siteApprovals[activeSiteOrigin] = true;
  await persistSiteApprovals();
  renderApprovedSites();

  const storedSettings = normalizeSettings(await storageGet(STORAGE_KEY));
  const sentToTab = await applyToActiveTab(storedSettings);
  setStatus(
    sentToTab
      ? "Site added to approved list and applied on this tab."
      : "Site added to approved list.",
    false
  );
}

async function toggleSiteApproval(event) {
  const checkbox = event.target;
  if (!checkbox || checkbox.type !== "checkbox") {
    return;
  }

  const origin = checkbox.dataset.origin || "";
  if (!origin) {
    return;
  }

  siteApprovals[origin] = checkbox.checked;
  await persistSiteApprovals();
  renderApprovedSites();

  const storedSettings = normalizeSettings(await storageGet(STORAGE_KEY));
  const sentToTab = await applyToActiveTab(storedSettings);
  setStatus(
    checkbox.checked
      ? sentToTab
        ? "Site approved and applied on this tab."
        : "Site approved."
      : sentToTab
        ? "Site unchecked. Theme removed from this tab."
        : "Site unchecked.",
    false
  );
}

async function saveSettingsFromForm() {
  const settings = readForm();

  if (settings.themeId === "custom" && !settings.customImageUrl) {
    setStatus("Enter a valid custom image URL.", true);
    return;
  }

  await storageSet({ [STORAGE_KEY]: settings });
  const sentToTab = await applyToActiveTab(settings);
  setStatus(
    sentToTab
      ? "Theme saved and applied to this tab."
      : "Theme saved. Open a supported chat tab to apply.",
    false
  );
}

async function resetSettings() {
  const settings = { ...DEFAULT_SETTINGS };
  await storageSet({ [STORAGE_KEY]: settings });
  writeForm(settings);
  await applyToActiveTab(settings);
  setStatus("Theme reset to defaults.", false);
}

async function init() {
  populateThemeDropdown();

  const [stored, storedApprovals, siteOrigin] = await Promise.all([
    storageGet(STORAGE_KEY),
    storageGet(SITE_APPROVALS_KEY),
    getActiveSiteOrigin()
  ]);

  const settings = normalizeSettings(stored);
  siteApprovals = normalizeSiteApprovals(storedApprovals);
  activeSiteOrigin = siteOrigin;

  writeForm(settings);
  updateCurrentSiteText();
  renderApprovedSites();

  if (typeof storedApprovals === "undefined") {
    await persistSiteApprovals();
  }

  els.themeSelect.addEventListener("change", () => {
    updateCustomVisibility();
    updateSliderOutput();
  });

  for (const slider of [
    els.blurAmount,
    els.brightnessAmount,
    els.inputSize,
    els.headSize
  ]) {
    slider.addEventListener("input", updateSliderOutput);
  }

  els.saveBtn.addEventListener("click", saveSettingsFromForm);
  els.resetBtn.addEventListener("click", resetSettings);
  els.addSiteBtn.addEventListener("click", addCurrentSiteToApprovals);
}

init().catch(() => {
  setStatus("Failed to initialize extension popup.", true);
});
