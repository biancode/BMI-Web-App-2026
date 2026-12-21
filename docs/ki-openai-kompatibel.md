# OpenAI-kompatiblen KI-Zugang einrichten

Der BMI-Tracker spricht die Chat-Completions-API unter
`{Basis-URL}/chat/completions`. Anbieter, Basis-URL, Modell und Key bzw. Token
werden nur in der App unter **Einstellungen → KI-Assistent** gespeichert.

Zugangsdaten gehören nicht in den Quellcode, nicht in Issues und nicht in die
Git-Historie.

## DSGVO und personenbezogene Daten

Der KI-Chat sendet bei jeder Nachricht die gespeicherten App-Daten an den
gewählten Dienst. Dazu gehören personenbezogene Angaben wie Benutzername,
E-Mail, Größe, Gewicht, Alter, Geschlecht und BMI-Werte.

Deshalb gilt:

- Nur KI-Dienste verwenden, die **DSGVO-konform** betrieben werden.
- Vor dem Einsatz prüfen, wo die Daten verarbeitet werden, ob ein
  Auftragsverarbeitungsvertrag besteht und ob Trainingsnutzung ausgeschlossen ist.
- Zum Ausprobieren nur **erfundene** Profil- und Gewichtswerte verwenden.
- Für lokale Tests ohne Cloud-Übertragung eignet sich **LM Studio** auf dem
  eigenen Rechner.
- Cloud-Dienste wie OpenRouter oder OpenAI nur nutzen, wenn der konkrete
  Vertrag und die Datenverarbeitung zur DSGVO passen.

Die App filtert API-Keys aus dem Versand. Profil- und Messdaten bleiben trotzdem
Teil der Anfrage.

## Gemeinsame Angaben in den Einstellungen

| Feld | Bedeutung |
| --- | --- |
| Anbieter | OpenRouter, OpenAI, LM Studio oder ein anderer OpenAI-kompatibler Dienst |
| API-Basis-URL | Adresse bis einschließlich `/v1`, ohne `/chat/completions` |
| Modell | Modell-ID des Anbieters |
| API-Key | Cloud-Key oder LM-Studio-Token. Bleibt verschlüsselt im Browser |

Erlaubt sind HTTPS-URLs sowie lokale HTTP-Adressen `http://localhost` und
`http://127.0.0.1`. Ein leeres Key-Feld behält einen bereits gespeicherten Key.
**API-Key löschen** entfernt nur den Key, nicht Anbieter, URL oder Modell.

## OpenRouter

1. Key unter https://openrouter.ai/settings/keys erstellen.
2. In den Einstellungen **OpenRouter** wählen.
3. Basis-URL: `https://openrouter.ai/api/v1`
4. Modell z. B. `openai/gpt-4o-mini`
5. Key eintragen und **KI-Zugang speichern**.

## OpenAI

1. Key in der OpenAI-Konsole erstellen.
2. In den Einstellungen **OpenAI** wählen.
3. Basis-URL: `https://api.openai.com/v1`
4. Modell z. B. `gpt-4o-mini`
5. Key speichern.

Direkte Browser-Aufrufe an OpenAI können an CORS scheitern. Dann einen
OpenAI-kompatiblen Proxy oder LM Studio verwenden.

## LM Studio lokal testen

LM Studio stellt eine OpenAI-kompatible API auf dem eigenen Rechner bereit.
Die Daten verlassen den Rechner nur, wenn das geladene Modell oder ein
weitergeleiteter Dienst das tut. Für Unterricht und lokale Bewertung ist das
der vorgesehene Testweg.

### Voraussetzungen

- LM Studio installieren: https://lmstudio.ai
- Ein Chat-Modell laden, z. B. ein kleines lokales Modell
- Lokalen Server starten, Standardport `1234`

In LM Studio unter **Developer → Server Settings**:

1. Server starten
2. **Enable CORS** einschalten, weil der Browser die API direkt aufruft
3. **Require Authentication** einschalten und unter **Manage Tokens** einen
   Token erzeugen. Den Token sofort kopieren, er wird nicht erneut angezeigt.
4. Den Server nur lokal nutzen. **Serve on Local Network** nur einschalten,
   wenn das wirklich nötig ist, und dann immer mit Authentifizierung.

Alternativ per CLI:

```sh
lms server start --cors
lms ls
lms load <modell-id>
```

CORS und Authentifizierung danach in den Server-Einstellungen prüfen.

### Werte in der App

1. App öffnen, **Einstellungen → KI-Assistent**
2. Anbieter **LM Studio (lokal)**
3. Basis-URL: `http://127.0.0.1:1234/v1`
4. Modell: die Modell-ID aus LM Studio, z. B. die ID aus `lms ls`
5. API-Key: den LM-Studio-Token. Ist Authentifizierung aus, `lm-studio`
   eintragen.
6. Speichern, dann **AI-Chatbot** öffnen und eine Testfrage stellen.

Die App läuft z. B. unter http://localhost:5173, LM Studio unter
http://127.0.0.1:1234. Das sind verschiedene Ursprünge, deshalb muss CORS an
sein.

### Typische Fehler

| Symptom | Prüfung |
| --- | --- |
| `Die KI ist nicht erreichbar` | Server läuft, Port stimmt, CORS ist an |
| `401` oder Token-Hinweis | Authentifizierung und Token in den Einstellungen |
| Modellfehler | Modell geladen bzw. Just-in-Time-Laden aktiv, ID exakt übernehmen |
| Leere Antwort | Chat-Modell verwenden, kein reines Embedding-Modell |

## Anderer OpenAI-kompatibler Dienst

1. Anbieter **OpenAI-kompatibel** wählen.
2. Basis-URL des Dienstes eintragen, z. B. `https://example.invalid/v1`.
3. Modell-ID und Key speichern.
4. Nur Dienste verwenden, die DSGVO-konform mit personenbezogenen Daten umgehen
   und CORS für den Browser erlauben.

## Speicherung in der App

- Anbieter, URL und Modell liegen in `localStorage` unter `bmi-tracker:ai-config`.
- Der Key liegt verschlüsselt unter `bmi-tracker:ai-secret`.
- Der Schlüssel zum Entschlüsseln liegt in IndexedDB und verlässt den Browser nicht.
- Die App-Datenbank erhält diese Zugangsdaten nicht.
- XSS im Browser bleibt ein Restrisiko. Deshalb keine fremden Skripte einbinden
  und Keys nicht in Screenshots zeigen.

Siehe auch [src/ai/README.md](../src/ai/README.md) und
[src/settings/README.md](../src/settings/README.md).
