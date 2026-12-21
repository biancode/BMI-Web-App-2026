# KI-Chatbot

Chat-Assistent im BMI Tracker. Er beantwortet Fragen zu den gespeicherten
App-Daten über eine OpenAI-kompatible Chat-Completions-API.

## Dateien
`ai.html` (Oberfläche), `ai.css` (Design), `ai.js` (API-Aufruf und Daten)

## Einrichtung
1. Zugang in der App unter **Einstellungen → KI-Assistent** speichern:
   Anbieter, Basis-URL, Modell und Key bzw. Token.
2. Starten mit `npm ci` und `npm start`.
3. Den Chat in der App über **AI-Chatbot** öffnen.

Ausführliche Schritte für OpenRouter, OpenAI, LM Studio und andere
OpenAI-kompatible Dienste: [docs/ki-openai-kompatibel.md](../../docs/ki-openai-kompatibel.md).

Für lokale Tests eignet sich LM Studio mit Basis-URL `http://127.0.0.1:1234/v1`.
Dafür in LM Studio den Server und CORS einschalten.

## Daten und DSGVO
Bei jeder Nachricht werden Benutzername, Größe, Wunsch-BMI, Alter, Geschlecht
und die Messwerte an den gewählten KI-Dienst gesendet. Das sind personenbezogene
Daten. Nur Dienste verwenden, die **DSGVO-konform** arbeiten. Zum Testen nur
erfundene Werte verwenden. API-Keys und die E-Mail-Adresse gehen nicht mit in
die Anfrage an das Modell.

## Sicherheit
API-Key und Token gehören nicht in den Quellcode und nicht in die Git-Historie.
Sie werden ausschließlich lokal im Browser gespeichert, der Key verschlüsselt.
