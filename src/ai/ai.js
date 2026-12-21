// =====================================
// KI-KONFIGURATION AUS DEN EINSTELLUNGEN
// =====================================

function chatCompletionsUrl(baseUrl) {
    const normalized = String(baseUrl || "").replace(/\/+$/, "");
    return normalized.endsWith("/chat/completions") ? normalized : `${normalized}/chat/completions`;
}

async function getAiConfig() {
    if (!window.BmiStorage?.getAiConfig) {
        return { provider: "openrouter", baseUrl: "https://openrouter.ai/api/v1", model: "openai/gpt-4o-mini", apiKey: "" };
    }
    return BmiStorage.getAiConfig();
}


// =====================================
// HTML ELEMENTE
// =====================================

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");
const newChatBtn = document.getElementById("newChatBtn");

const connectionStatus = document.getElementById("connectionStatus");


// =====================================
// GESPRÄCHSVERLAUF
// =====================================

let conversation = [];


// =====================================
// NACHRICHT ANZEIGEN
// =====================================

function addMessage(text, type) {

    const message = document.createElement("div");
    message.className = `message ${type}`;

    const avatar = document.createElement("div");
    avatar.className = "avatar";

    avatar.textContent = type === "user" ? "👤" : "🤖";

    const content = document.createElement("div");
    content.className = "content";

    // Sicherer Text ohne ungeprüftes HTML
    content.textContent = text;

    message.appendChild(avatar);
    message.appendChild(content);

    chatMessages.appendChild(message);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    return message;
}


// =====================================
// OPENROUTER API AUFRUF
// =====================================




async function getAllAppData() {
    if (!window.BmiStorage) return "{}";
    const settings = await BmiStorage.getSettings();
    const entries = await BmiStorage.getEntries();
    return JSON.stringify({
        settings: {
            username: settings.username || "",
            height: settings.height || "",
            wishBmi: settings.wishBmi || "",
            age: settings.age || "",
            gender: settings.gender || ""
        },
        entries: entries.map((entry) => ({
            createdAt: entry.createdAt,
            weightKg: entry.weightKg,
            heightCm: entry.heightCm,
            bmi: entry.bmi,
            category: entry.category
        }))
    });
}


function isLocalAiUrl(baseUrl) {
    try {
        const url = new URL(baseUrl);
        return url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
    } catch (error) {
        return false;
    }
}

function describeAiError(error) {
    const message = String(error?.message || error || "");
    if (message === "Failed to fetch" || error?.name === "TypeError") {
        return "Die KI ist nicht erreichbar. Bei LM Studio den lokalen Server starten, CORS einschalten und die Basis-URL prüfen.";
    }
    return message;
}

async function askAI(messages) {
    const config = await getAiConfig();
    const headers = { "Content-Type": "application/json" };
    if (config.apiKey) {
        headers.Authorization = `Bearer ${config.apiKey}`;
    } else if (isLocalAiUrl(config.baseUrl)) {
        headers.Authorization = "Bearer lm-studio";
    }

    const response = await fetch(chatCompletionsUrl(config.baseUrl), {

        method: "POST",

        headers,

        body: JSON.stringify({

            model: config.model,

            messages: [
            {
                role: "system",
                content: `Du bist ein freundlicher Assistent in einer BMI-Tracker-App. Antworte auf Deutsch.
            Nutze für Fragen zu den Einträgen nur die folgenden Daten und erfinde keine Werte.
            Daten: ${await getAllAppData()}`
            },
                ...messages
            ],

            temperature: 0.7,
            max_tokens: 4096

        })

    });

    const data = await response.json();

    if (!response.ok) {

        const apiMessage = data.error?.message || `KI-Fehler: ${response.status}`;
        throw new Error(
            response.status === 401
                ? `${apiMessage} Token oder API-Key in den Einstellungen prüfen.`
                : apiMessage
        );

    }

    const message = data.choices?.[0]?.message || {};
    const answer = String(message.content || "").trim();

    if (!answer) {
        throw new Error("Die KI hat keine Antwort zurückgegeben. Bei lokalen Reasoning-Modellen ein Chat-Modell ohne Thinking wählen oder das Token-Limit erhöhen.");
    }

    return answer;
}


// =====================================
// CHAT NACHRICHT SENDEN
// =====================================

chatForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const message = chatInput.value.trim();

    if (!message || sendBtn.disabled) {
        return;
    }

    const currentConfig = await getAiConfig();
    if (!currentConfig.baseUrl || !currentConfig.model) {
        addMessage("Kein KI-Zugang hinterlegt. Bitte unter Einstellungen → KI-Assistent Anbieter, URL und Modell speichern.", "bot");
        return;
    }
    if (!currentConfig.apiKey && !isLocalAiUrl(currentConfig.baseUrl)) {
        addMessage("Kein API-Key hinterlegt. Bitte unter Einstellungen → KI-Assistent den Zugang speichern.", "bot");
        return;
    }

    // Begrüßung entfernen
    const welcome = chatMessages.querySelector(".welcome");

    if (welcome) {
        welcome.remove();
    }

    // Benutzernachricht anzeigen
    addMessage(message, "user");

    // Verlauf speichern
    conversation.push({
        role: "user",
        content: message
    });

    // Eingabe leeren
    chatInput.value = "";
    chatInput.style.height = "auto";

    // Senden deaktivieren
    sendBtn.disabled = true;

    // Ladeanzeige erstellen
    const loadingMessage = addMessage("⏳ KI denkt ...", "bot");

    if (connectionStatus) {
        connectionStatus.textContent = "● KI antwortet ...";
    }

    try {

        const answer = await askAI(conversation);

        // KI-Antwort speichern
        conversation.push({
            role: "assistant",
            content: answer
        });

        // Ladeanzeige entfernen
        loadingMessage.remove();

        // KI-Antwort anzeigen
        addMessage(answer, "bot");

        if (connectionStatus) {
            connectionStatus.textContent = "● KI verbunden";
            connectionStatus.style.color = "#4ade80";
        }

    } catch (error) {

        console.error("KI-Fehler:", error);

        loadingMessage.remove();

        // Fehler im Chat anzeigen
        addMessage(
            "Fehler: " + describeAiError(error),
            "bot"
        );

        // Fehlgeschlagene Nachricht aus dem Verlauf entfernen
        conversation.pop();

        if (connectionStatus) {
            connectionStatus.textContent = "● Verbindungsfehler";
            connectionStatus.style.color = "#ff5555";
        }

    } finally {

        sendBtn.disabled = false;
        chatInput.focus();

    }

});


// =====================================
// CHAT LÖSCHEN
// =====================================

function clearChat() {

    conversation = [];

    chatMessages.innerHTML = `
        <div class="welcome">
            <div class="welcome-icon">🤖</div>
            <h1>Wie kann ich dir helfen?</h1>
            <p>Stelle mir eine Frage und ich helfe dir weiter.</p>
            <p class="privacy-note">Der Chat sendet personenbezogene App-Daten an die KI aus den Einstellungen. Nur DSGVO-konforme Dienste verwenden. Zum lokalen Testen eignet sich LM Studio.</p>
        </div>
    `;

}

if (clearBtn) {
    clearBtn.addEventListener("click", clearChat);
}

if (newChatBtn) {
    newChatBtn.addEventListener("click", clearChat);
}


// =====================================
// TEXTFELD AUTOMATISCH VERGRÖSSERN
// =====================================

chatInput.addEventListener("input", () => {

    chatInput.style.height = "auto";

    chatInput.style.height =
        Math.min(chatInput.scrollHeight, 180) + "px";

});


// =====================================
// ENTER ZUM SENDEN
// =====================================

chatInput.addEventListener("keydown", (event) => {

    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
    ) {

        event.preventDefault();

        chatForm.requestSubmit();

    }

});


// =====================================
// START
// =====================================

console.log("KI-Chatbot wurde gestartet.");

if (connectionStatus) {
    connectionStatus.textContent = "● Bereit";
}
