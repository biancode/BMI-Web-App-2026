# Mitwirken

Diese Hinweise gelten für Forks, Feature-Branches und Pull Requests am BMI-Tracker.

## Voraussetzungen

- Node.js mit npm
- Git
- Für den Datenbankmodus: Docker Desktop bzw. Docker Engine mit Compose

```sh
npm ci
npm start
```

Die App läuft unter http://localhost:5173/src/index/index.html.

## Arbeitsweise

1. Eigenen Fork von `biancode/BMI-Web-App-2026` verwenden.
2. Feature-Branch vom aktuellen `develop` anlegen.
3. Änderungen klein und nachvollziehbar halten.
4. Vor dem Pull Request lokal prüfen:
   - `npm start`
   - `npm run build:dist`
   - `npm test`
   - bei API- oder Docker-Änderungen `npm run docker:up`
5. Pull Request gegen `develop` im Upstream stellen.

`main` und Release-Branches bleiben für den Integrationsstand. Neue Funktionen
zuerst auf `develop` zusammenführen.

## Projektbereiche

| Bereich | Ordner | Zuständigkeit |
| --- | --- | --- |
| Startseite und Navigation | `src/index/` | John |
| Dashboard | `src/dashboard/` | John |
| Gewichtseingabe | `src/forms/` | Jonas |
| Tabelle | `src/tabels/` | Alex |
| Einstellungen | `src/settings/` | Malte |
| KI-Chat | `src/ai/` | Jan |
| API, Datenbank, Docker | `backend/`, `docker/` | Alex |
| Gemeinsame Hilfen | `src/shared/` | alle, nach Absprache |

Gemeinsame Dateien wie `src/index/index.html`, `src/shared/storage.js` und
`src/shared/app-settings.js` vor größeren Umbauten abstimmen.

## Secrets

Keine API-Keys, Passwörter, Tokens oder privaten Zugangsdaten in Code,
Dokumentation, Issues oder Git-Historie ablegen.

- KI-Keys und LM-Studio-Tokens nur in der App unter **Einstellungen → KI-Assistent** speichern.
- `.env` und lokale Schlüsseldateien nicht committen.
- Der Chat sendet personenbezogene Daten. Nur DSGVO-konforme KI-Dienste verwenden
  und zum Testen erfundene Profilwerte nutzen. Einrichtung:
  [docs/ki-openai-kompatibel.md](docs/ki-openai-kompatibel.md).
- Wenn ein Secret doch committed wurde: Key sofort widerrufen, aus dem Code
  entfernen und die Historie bereinigen. Danach den Stand mit dem Team abstimmen,
  bevor erneut gepusht wird.
- Platzhalter wie `DEIN_API_KEY` sind erlaubt, echte Werte nicht.

Der KI-Chat liest Anbieter, URL, Modell und Key zur Laufzeit aus dem Browser.
`src/ai/ai.js` bleibt ohne Zugangsdaten.

## Daten und Speicherung

- Standard ist `storageMode: "local"` in `src/shared/app-settings.js`.
- Docker setzt `storageMode` auf `"db"` über `docker/app-settings.js`.
- Neue Felder in Einstellungen oder Einträgen in `src/shared/storage.js`
  und bei Bedarf in `backend/server.js` ergänzen.
- Lokale Browserdaten und die Datenbank werden nicht automatisch synchronisiert.

## Oberfläche

Unterseiten werden von `src/index/index.html` per `LoadPage()` in die Shell geladen.
Neue Seiten brauchen:

- HTML, CSS und JavaScript im eigenen Ordner
- einen Navigationseintrag in `src/index/index.html`
- Styles, die nur die eigene Seite betreffen

Farbschemata liegen in `src/shared/themes.css`. Neue Themes zusätzlich in den
Einstellungen und in der Backend-Validierung eintragen.

## Tests und Builds

```sh
npm test
npm run build
npm run build:dist
npm run preview
npm run check
```

Gulp-Details: [GULP.md](GULP.md).
Docker-Weitergabe: [docker/INSTALL.md](docker/INSTALL.md).

## Pull Requests

Im Pull Request kurz beschreiben:

- welche Funktion geändert wurde
- wie sie lokal geprüft wurde
- ob Dist, Docker oder die API betroffen sind

Keine Secrets in Screenshots, Logs oder Beispiel-Daten verwenden.
Zum Testen nur erfundene Profil- und Gewichtswerte nutzen.
