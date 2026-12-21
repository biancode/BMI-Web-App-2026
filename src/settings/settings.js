/* Datenquelle wird in src/shared/app-settings.js festgelegt. */

const DEFAULT_SETTINGS = {
  username: "",
  email: "",
  wishBmi: "",
  height: "",
  age: "",
  gender: "",
  theme: "light",
};

const THEMES = ["light", "dark", "ki-light", "ki-dark", "christmas"];
const THEME_CACHE_KEY = "bmi-tracker:theme";
const GENDERS = ["", "female", "male", "diverse"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

const fetchSettings = () => BmiStorage.getSettings();
const uploadSettings = (settings) => BmiStorage.saveSettings(settings);
const changePassword = (current, next) => BmiStorage.changePassword(current, next);

/* Unbekannte Felder vom Server ignorieren, ungültige Werte auf den Standard zurücksetzen. */
function normalizeSettings(raw) {
  const settings = { ...DEFAULT_SETTINGS };
  Object.keys(DEFAULT_SETTINGS).forEach((key) => {
    if (raw && raw[key] !== undefined && raw[key] !== null) settings[key] = String(raw[key]);
  });
  if (!THEMES.includes(settings.theme)) settings.theme = DEFAULT_SETTINGS.theme;
  if (!GENDERS.includes(settings.gender)) settings.gender = DEFAULT_SETTINGS.gender;
  return settings;
}

/* Vorschau ohne persist; nach Laden/Speichern merkt sich die App das Schema für den nächsten Start. */
function applyTheme(theme, { persist = false } = {}) {
  document.documentElement.setAttribute("data-theme", theme);
  if (!persist) return;
  try {
    localStorage.setItem(THEME_CACHE_KEY, theme);
  } catch (error) {
    /* kein localStorage verfügbar */
  }
}

function currentTheme() {
  const theme = document.documentElement.getAttribute("data-theme");
  return THEMES.includes(theme) ? theme : DEFAULT_SETTINGS.theme;
}

function readForm(form) {
  const data = new FormData(form);
  return {
    username: (data.get("username") ?? "").trim(),
    email: (data.get("email") ?? "").trim(),
    wishBmi: data.get("wishBmi") ?? "",
    height: data.get("height") ?? "",
    age: data.get("age") ?? "",
    gender: data.get("gender") ?? "",
    theme: data.get("theme") || DEFAULT_SETTINGS.theme,
  };
}

function fillForm(form, settings) {
  form.elements.username.value = settings.username;
  form.elements.email.value = settings.email;
  form.elements.wishBmi.value = settings.wishBmi;
  form.elements.height.value = settings.height;
  form.elements.age.value = settings.age;
  form.elements.gender.value = settings.gender;
  form.elements.theme.value = settings.theme;
}

/* --- Fehlermeldungen ---------------------------------------------------- */

function setError(inputId, message) {
  const input = document.getElementById(inputId);
  const output = document.getElementById(`${inputId}-error`);

  if (output) output.textContent = message;
  if (input) {
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }
}

function clearErrors(inputIds) {
  inputIds.forEach((id) => setError(id, ""));
}

const statusTimers = new Map();

function showStatus(element, message, variant) {
  element.textContent = message;
  element.classList.remove("settings-status--error", "settings-status--success");
  if (variant) element.classList.add(`settings-status--${variant}`);

  clearTimeout(statusTimers.get(element));

  /* Fehler bleiben stehen, Erfolgsmeldungen blenden sich aus. */
  if (variant !== "error") {
    statusTimers.set(
      element,
      setTimeout(() => {
        element.textContent = "";
        element.classList.remove("settings-status--success");
      }, 2500),
    );
  }
}

/* --- Prüfungen ---------------------------------------------------- */

/* Leere Felder sind erlaubt, gefüllte müssen im Rahmen liegen. */
function checkNumber(value, { min, max, label }) {
  if (value === "") return "";
  const number = Number(value);
  if (Number.isNaN(number)) return `${label} muss eine Zahl sein.`;
  if (number < min || number > max) return `${label} muss zwischen ${min} und ${max} liegen.`;
  return "";
}

const SETTINGS_FIELDS = ["username", "email", "wish-bmi", "height", "age"];

function validateSettings(values) {
  const errors = {};

  if (values.username && values.username.length < 3) {
    errors.username = "Der Benutzername braucht mindestens 3 Zeichen.";
  }

  if (values.email && !EMAIL_PATTERN.test(values.email)) {
    errors.email = "Bitte eine gültige E-Mail Adresse eingeben.";
  }

  const wishBmi = checkNumber(values.wishBmi, { min: 10, max: 60, label: "Der Wunsch BMI" });
  if (wishBmi) errors["wish-bmi"] = wishBmi;

  const height = checkNumber(values.height, { min: 50, max: 260, label: "Die Größe" });
  if (height) errors.height = height;

  const age = checkNumber(values.age, { min: 1, max: 120, label: "Das Alter" });
  if (age) errors.age = age;

  return errors;
}

const PASSWORD_FIELDS = ["current-password", "new-password", "repeat-password"];

function validatePassword({ current, next, repeat }) {
  const errors = {};

  if (!current) {
    errors["current-password"] = "Bitte das aktuelle Passwort eingeben.";
  }

  if (!next) {
    errors["new-password"] = "Bitte ein neues Passwort eingeben.";
  } else if (next.length < MIN_PASSWORD_LENGTH) {
    errors["new-password"] = `Das neue Passwort braucht mindestens ${MIN_PASSWORD_LENGTH} Zeichen.`;
  } else if (next === current) {
    errors["new-password"] = "Das neue Passwort muss sich vom aktuellen unterscheiden.";
  }

  if (!repeat) {
    errors["repeat-password"] = "Bitte das neue Passwort wiederholen.";
  } else if (next && repeat !== next) {
    errors["repeat-password"] = "Die Passwörter stimmen nicht überein.";
  }

  return errors;
}

/* --- Start ---------------------------------------------------- */

function initSettings() {
  const form = document.getElementById("settings-form");
  if (!form) return;
  const status = document.getElementById("settings-status");
  const passwordForm = document.getElementById("password-form");
  const passwordStatus = document.getElementById("password-status");
  const showPasswords = document.getElementById("show-passwords");

  /* Aktives Schema nicht auf den Standard zurücksetzen, bis die Einstellungen geladen sind */
  fillForm(form, { ...DEFAULT_SETTINGS, theme: currentTheme() });
  let savedTheme = currentTheme();

  async function loadSettings() {
  return fetchSettings()
    .then((remote) => {
      if (!remote) return;
      const settings = normalizeSettings(remote);
      fillForm(form, settings);
      savedTheme = settings.theme;
      applyTheme(settings.theme, { persist: true });
    })
    .catch((error) => {
      showStatus(status, `Laden fehlgeschlagen: ${error.message}`, "error");
    });
  }
  loadSettings();

  /* Das Theme wirkt sofort, auch ohne Speichern. */
  form.elements.theme.forEach((radio) => {
    radio.addEventListener("change", (event) => applyTheme(event.target.value));
  });

  /* Wird die Seite ohne Speichern verlassen, gilt wieder das gespeicherte Schema */
  window.bmiSettingsNav?.abort();
  window.bmiSettingsNav = new AbortController();
  document.querySelectorAll(".sidebar a").forEach((link) => {
    link.addEventListener("click", () => {
      if (form.isConnected && currentTheme() !== savedTheme) applyTheme(savedTheme);
      window.bmiSettingsNav.abort();
    }, { signal: window.bmiSettingsNav.signal });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const values = readForm(form);
    const errors = validateSettings(values);

    clearErrors(SETTINGS_FIELDS);
    Object.entries(errors).forEach(([field, message]) => setError(field, message));

    if (Object.keys(errors).length > 0) {
      showStatus(status, "Bitte die markierten Felder prüfen.", "error");
      return;
    }

    try {
      await uploadSettings(values);
      savedTheme = values.theme;
      applyTheme(values.theme, { persist: true });
      showStatus(status, "Gespeichert", "success");
    } catch (error) {
      showStatus(status, `Speichern fehlgeschlagen: ${error.message}`, "error");
    }
  });

  showPasswords.addEventListener("change", () => {
    const type = showPasswords.checked ? "text" : "password";
    PASSWORD_FIELDS.forEach((id) => {
      document.getElementById(id).type = type;
    });
  });

  passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = new FormData(passwordForm);
    const current = data.get("currentPassword") ?? "";
    const next = data.get("newPassword") ?? "";
    const errors = validatePassword({
      current,
      next,
      repeat: data.get("repeatPassword") ?? "",
    });

    clearErrors(PASSWORD_FIELDS);
    Object.entries(errors).forEach(([field, message]) => setError(field, message));

    if (Object.keys(errors).length > 0) {
      showStatus(passwordStatus, "Bitte die markierten Felder prüfen.", "error");
      return;
    }

    try {
      await changePassword(current, next);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        setError("current-password", "Das aktuelle Passwort ist falsch.");
        showStatus(passwordStatus, "Bitte die markierten Felder prüfen.", "error");
      } else {
        showStatus(passwordStatus, `Passwort nicht geändert: ${error.message}`, "error");
      }
      return;
    }

    passwordForm.reset();
    showPasswords.checked = false;
    PASSWORD_FIELDS.forEach((id) => {
      document.getElementById(id).type = "password";
    });
    showStatus(passwordStatus, "Passwort geändert", "success");
  });
}

/* --- KI-Assistent: OpenAI-kompatibler Zugang --------------------------- */

const AI_PROVIDER_DEFAULTS = {
  openrouter: { baseUrl: "https://openrouter.ai/api/v1", model: "openai/gpt-4o-mini" },
  openai: { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  lmstudio: { baseUrl: "http://127.0.0.1:1234/v1", model: "" },
  custom: { baseUrl: "", model: "" },
};

/* Nur Anfang und Ende zeigen, damit der Key nicht offen auf dem Bildschirm steht */
function maskApiKey(apiKey) {
  return apiKey.length > 12 ? `${apiKey.slice(0, 8)}…${apiKey.slice(-4)}` : "••••";
}

function isAllowedAiUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return true;
    return url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  } catch (error) {
    return false;
  }
}

function isLocalAiUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  } catch (error) {
    return false;
  }
}

function initAiKey() {
  const form = document.getElementById("ai-key-form");
  if (!form) return;
  const providerInput = document.getElementById("ai-provider");
  const baseUrlInput = document.getElementById("ai-base-url");
  const modelInput = document.getElementById("ai-model");
  const input = document.getElementById("ai-api-key");
  const showKey = document.getElementById("ai-api-key-show");
  const saved = document.getElementById("ai-api-key-saved");
  const deleteButton = document.getElementById("ai-api-key-delete");
  const status = document.getElementById("ai-key-status");

  async function render() {
    const config = await BmiStorage.getAiConfig();
    providerInput.value = config.provider;
    baseUrlInput.value = config.baseUrl;
    modelInput.value = config.model;
    saved.textContent = config.hasApiKey
      ? `Gespeichert: ${maskApiKey(config.apiKey || "********")}`
      : "Kein API-Key gespeichert.";
    deleteButton.disabled = !config.hasApiKey;
    modelInput.placeholder = config.provider === "lmstudio"
      ? "Modell-ID aus LM Studio, z. B. liquid/lfm2.5-1.2b"
      : "openai/gpt-4o-mini";
    baseUrlInput.placeholder = config.provider === "lmstudio"
      ? "http://127.0.0.1:1234/v1"
      : "https://openrouter.ai/api/v1";
  }

  providerInput.addEventListener("change", () => {
    const defaults = AI_PROVIDER_DEFAULTS[providerInput.value] || AI_PROVIDER_DEFAULTS.custom;
    if (providerInput.value !== "custom") {
      baseUrlInput.value = defaults.baseUrl;
      modelInput.value = defaults.model;
    }
    modelInput.placeholder = providerInput.value === "lmstudio"
      ? "Modell-ID aus LM Studio, z. B. liquid/lfm2.5-1.2b"
      : "openai/gpt-4o-mini";
    baseUrlInput.placeholder = providerInput.value === "lmstudio"
      ? "http://127.0.0.1:1234/v1"
      : "https://openrouter.ai/api/v1";
  });

  showKey.addEventListener("change", () => {
    input.type = showKey.checked ? "text" : "password";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const apiKey = input.value.trim();
    const baseUrl = baseUrlInput.value.trim();
    const model = modelInput.value.trim();
    clearErrors(["ai-api-key", "ai-base-url", "ai-model"]);

    const current = await BmiStorage.getAiConfig();
    let invalid = false;

    if (!baseUrl || !isAllowedAiUrl(baseUrl)) {
      setError("ai-base-url", "Bitte eine gültige HTTPS-URL oder eine lokale Adresse eingeben.");
      invalid = true;
    }
    if (!model) {
      setError("ai-model", "Bitte ein Modell eintragen.");
      invalid = true;
    }
    if (!apiKey && !current.hasApiKey && !isLocalAiUrl(baseUrl)) {
      setError("ai-api-key", "Bitte einen API-Key eingeben.");
      invalid = true;
    }
    if (apiKey && /\s/.test(apiKey)) {
      setError("ai-api-key", "Der API-Key darf keine Leerzeichen enthalten.");
      invalid = true;
    }
    if (invalid) {
      showStatus(status, "Bitte die markierten Felder prüfen.", "error");
      return;
    }

    try {
      await BmiStorage.saveAiConfig({
        provider: providerInput.value,
        baseUrl,
        model,
        apiKey,
      });
    } catch (error) {
      showStatus(status, `Speichern fehlgeschlagen: ${error.message}`, "error");
      return;
    }
    input.value = "";
    showKey.checked = false;
    input.type = "password";
    await render();
    showStatus(status, "KI-Zugang gespeichert", "success");
  });

  deleteButton.addEventListener("click", async () => {
    await BmiStorage.deleteApiKey();
    input.value = "";
    setError("ai-api-key", "");
    await render();
    showStatus(status, "API-Key gelöscht", "success");
  });

  render().catch((error) => {
    showStatus(status, `KI-Zugang konnte nicht geladen werden: ${error.message}`, "error");
  });
}

function initSettingsPage() {
  initSettings();
  initAiKey();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSettingsPage, { once: true });
} else {
  initSettingsPage();
}
