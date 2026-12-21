window.BmiStorage = (() => {
  const key = 'bmi-tracker:';
  const mode = () => window.BmiAppSettings.storageMode === 'db' ? 'db' : 'local';
  const read = (name, fallback) => {
    const value = localStorage.getItem(key + name);
    return value === null ? fallback : JSON.parse(value);
  };
  const write = (name, value) => localStorage.setItem(key + name, JSON.stringify(value));
  const AI_DEFAULTS = Object.freeze({
    provider: 'openrouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'openai/gpt-4o-mini',
  });
  const AI_PROVIDER_DEFAULTS = Object.freeze({
    openrouter: AI_DEFAULTS,
    openai: Object.freeze({ provider: 'openai', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' }),
    lmstudio: Object.freeze({ provider: 'lmstudio', baseUrl: 'http://127.0.0.1:1234/v1', model: '' }),
    custom: Object.freeze({ provider: 'custom', baseUrl: '', model: '' }),
  });
  const AI_SECRET_KEY = key + 'ai-secret';
  const LEGACY_API_KEY = key + 'openrouter-api-key';
  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();

  function bytesToBase64(bytes) {
    let binary = '';
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary);
  }

  function base64ToBytes(value) {
    const binary = atob(value);
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  }

  function openSecureDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('bmi-tracker-secure', 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains('keys')) {
          request.result.createObjectStore('keys');
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Sicherer Speicher nicht verfügbar.'));
    });
  }

  async function getWrapKey() {
    if (!window.crypto?.subtle || !window.indexedDB) {
      throw new Error('Dieser Browser kann den API-Key nicht sicher speichern.');
    }
    const db = await openSecureDb();
    const existing = await new Promise((resolve, reject) => {
      const tx = db.transaction('keys', 'readonly');
      const request = tx.objectStore('keys').get('ai-wrap');
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
    if (existing) return existing;
    const created = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    await new Promise((resolve, reject) => {
      const tx = db.transaction('keys', 'readwrite');
      tx.objectStore('keys').put(created, 'ai-wrap');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return created;
  }

  async function encryptSecret(plain) {
    const wrapKey = await getWrapKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, wrapKey, textEncoder.encode(plain));
    return JSON.stringify({ v: 1, iv: bytesToBase64(iv), data: bytesToBase64(new Uint8Array(cipher)) });
  }

  async function decryptSecret(payload) {
    if (!payload) return '';
    try {
      const parsed = JSON.parse(payload);
      if (!parsed?.iv || !parsed?.data) return '';
      const wrapKey = await getWrapKey();
      const plain = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: base64ToBytes(parsed.iv) },
        wrapKey,
        base64ToBytes(parsed.data),
      );
      return textDecoder.decode(plain);
    } catch (error) {
      return '';
    }
  }

  function normalizeAiConfig(raw) {
    const provider = Object.prototype.hasOwnProperty.call(AI_PROVIDER_DEFAULTS, raw?.provider)
      ? raw.provider
      : AI_DEFAULTS.provider;
    const defaults = AI_PROVIDER_DEFAULTS[provider];
    return {
      provider,
      baseUrl: String(raw?.baseUrl || defaults.baseUrl).trim().replace(/\/+$/, ''),
      model: String(raw?.model || defaults.model).trim(),
    };
  }

  async function migrateLegacyApiKey() {
    const legacy = localStorage.getItem(LEGACY_API_KEY);
    if (!legacy) return;
    if (!localStorage.getItem(AI_SECRET_KEY)) {
      localStorage.setItem(AI_SECRET_KEY, await encryptSecret(legacy));
    }
    localStorage.removeItem(LEGACY_API_KEY);
  }

  async function request(path, method = 'GET', body) {
    const response = await fetch('/api' + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      const details = await response.json().catch(() => null);
      const error = new Error(details?.error || `Datenbank-Anfrage fehlgeschlagen (${response.status}).`);
      error.status = response.status;
      throw error;
    }
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }
  async function getSettings() {
    return mode() === 'local' ? read('settings', {}) : (await request('/settings')) || {};
  }
  return {
    mode,
    getSettings,
    async saveSettings(settings) {
      if (mode() === 'local') write('settings', settings);
      else await request('/settings', 'PUT', settings);
    },
    async getEntries() {
      const entries = mode() === 'local' ? read('entries', []) : await request('/bmi');
      if (!Array.isArray(entries)) throw new Error('Ungültige Tabellendaten.');
      return entries;
    },
    async saveWeight(weight) {
      if (!Number.isFinite(weight) || weight <= 0) throw new Error('Bitte ein gültiges Gewicht eingeben.');
      if (mode() === 'db') return request('/weights', 'POST', { weight });
      const settings = await getSettings();
      const height = Number(settings.height);
      const bmi = height > 0 ? weight / ((height / 100) ** 2) : null;
      const entry = {
        ...settings,
        id: crypto.randomUUID(),
        name: settings.username || '',
        heightCm: height || null,
        weightKg: weight,
        bmi,
        category: bmi === null ? '–' : bmi < 18.5 ? 'Untergewicht' : bmi < 25 ? 'Normalgewicht' : bmi < 30 ? 'Übergewicht' : 'Adipositas',
        createdAt: new Date().toISOString(),
      };
      const entries = read('entries', []);
      entries.push(entry);
      write('entries', entries);
      return entry;
    },
    /* KI-Zugang: Key verschlüsselt im Browser, nie an die App-API oder Datenbank */
    getAiDefaults() {
      return { ...AI_DEFAULTS };
    },
    getAiProviderDefaults(provider) {
      const defaults = AI_PROVIDER_DEFAULTS[provider] || AI_PROVIDER_DEFAULTS.custom;
      return { ...defaults };
    },
    async getAiConfig() {
      await migrateLegacyApiKey();
      const meta = normalizeAiConfig(read('ai-config', AI_DEFAULTS));
      return {
        ...meta,
        apiKey: await decryptSecret(localStorage.getItem(AI_SECRET_KEY)),
        hasApiKey: Boolean(localStorage.getItem(AI_SECRET_KEY)),
      };
    },
    async saveAiConfig({ provider, baseUrl, model, apiKey }) {
      const meta = normalizeAiConfig({ provider, baseUrl, model });
      write('ai-config', meta);
      if (typeof apiKey === 'string' && apiKey.trim()) {
        localStorage.setItem(AI_SECRET_KEY, await encryptSecret(apiKey.trim()));
      }
      localStorage.removeItem(LEGACY_API_KEY);
      return this.getAiConfig();
    },
    async deleteApiKey() {
      localStorage.removeItem(AI_SECRET_KEY);
      localStorage.removeItem(LEGACY_API_KEY);
    },
    async getApiKey() {
      const config = await this.getAiConfig();
      return config.apiKey;
    },
    async changePassword(currentPassword, newPassword) {
      if (mode() === 'local') throw new Error('Passwortänderungen stehen nur im Datenbankmodus zur Verfügung.');
      return request('/password', 'POST', { currentPassword, newPassword });
    },
  };
})();
