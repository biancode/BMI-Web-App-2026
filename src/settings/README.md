# Einstellungen

Auf der Einstellungsseite werden Konto, persönliche Angaben, Darstellung,
Passwort und der KI-Zugang angepasst.

Die Speicherung folgt `storageMode` in `src/shared/app-settings.js`:

- `"local"`: Profil im Browser-`localStorage`
- `"db"`: Profil über die API unter `/api/settings`

Der KI-Zugang bleibt immer nur im Browser, auch im Datenbankmodus.
Anbieter, URL und Modell liegen unter `bmi-tracker:ai-config`, der Key
verschlüsselt unter `bmi-tracker:ai-secret`.

## Felder

### Konto
- Benutzername (mindestens 3 Zeichen)
- E-Mail Adresse

### Persönliche Angaben
- Wunsch BMI (10 – 60)
- Größe in cm (50 – 260)
- Alter (1 – 120)
- Geschlecht (Keine Angabe / Weiblich / Männlich / Divers)

### Darstellung
- Hell, Dunkel, KI Hell, KI Dunkel, Weihnachten
- Das gewählte Schema gilt für die gesamte App

### Passwort ändern
- Aktuelles Passwort, neues Passwort (mindestens 8 Zeichen), Wiederholung
- Option „Passwörter anzeigen“
- Im lokalen Modus nicht verfügbar

### KI-Assistent
- Anbieter: OpenRouter, OpenAI, LM Studio (lokal), OpenAI-kompatibel
- API-Basis-URL, Modell, API-Key bzw. Token
- Speichern und Key löschen
- Anzeige nur maskiert, z. B. Anfang und Ende des Keys
- Hinweis: Der Chat sendet personenbezogene Daten. Nur DSGVO-konforme KI nutzen.

Einrichtung und LM-Studio-Test:
[docs/ki-openai-kompatibel.md](../../docs/ki-openai-kompatibel.md).

Alle Profilfelder dürfen leer bleiben. Gefüllte Felder werden vor dem Speichern
geprüft, Fehler erscheinen direkt unter dem Feld. Für die BMI-Berechnung muss
die Größe gespeichert sein.

## API

| Methode | Pfad | Zweck |
| --- | --- | --- |
| GET | `/settings` | Einstellungen laden |
| PUT | `/settings` | Einstellungen speichern |
| POST | `/password` | Passwort ändern (`currentPassword`, `newPassword`) |

Die aktuelle Backend-API hat noch keine Benutzeranmeldung. `/password` antwortet
deshalb mit `501`.

## Sicherheit

Den API-Key nicht in `src/ai/ai.js` oder anderen Quellcodedateien eintragen.
Siehe [src/ai/README.md](../ai/README.md) und [CONTRIBUTING.md](../../CONTRIBUTING.md).
