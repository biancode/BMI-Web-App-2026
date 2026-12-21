# BMI Web App

BMI-Tracker mit Dashboard, Gewichtseingabe, Tabelle, Einstellungen und KI-Chat.
Die Oberfläche liegt unter `src/`, gemeinsame Hilfen unter `src/shared/`.

## Überblick

![img.png](public/assets/images/img.png)

## Nach dem Klonen oder bei geänderten Abhängigkeiten

```sh
npm ci
```

## Entwicklung

```sh
npm start
```

`npm start` und `npm run dev` starten den lokalen Webserver unter
http://localhost:5173 und öffnen die App unter
http://localhost:5173/src/index/index.html
automatisch im Browser. Änderungen an HTML, JavaScript und CSS werden automatisch
übernommen. Tailwind läuft parallel im Watch-Modus. Mit `Strg+C` beendest du beide
Prozesse. Ist Port 5173 bereits belegt, beende zuerst den dort laufenden Server.

Falls PowerShell `npm.ps1` blockiert, verwende `npm.cmd start` (bzw. `npm.cmd ci`).

## npm-Scripts

| Befehl | Zweck |
| --- | --- |
| `npm start` / `npm run dev` | Entwicklungsserver mit Vite und Tailwind-Watch |
| `npm run dev:gulp` | Alternative Entwicklung mit Gulp und BrowserSync |
| `npm run build` | Tailwind-CSS nach `public/css/styles.min.css` |
| `npm run build:dist` | Vollständiger Gulp-Build nach `dist/` |
| `npm run preview` | Dist bauen und lokal unter Port 4173 starten |
| `npm run serve:dist` | Vorhandenes `dist/` ohne Neubau ausliefern |
| `npm test` | Playwright-Navigationstests, Browser wird bei Bedarf installiert |
| `npm run test:headed` | Dieselben Tests mit sichtbarem Browser |
| `npm run check` | Build, Dist und Tests hintereinander |
| `npm run docker:up` | App mit PostgreSQL unter http://localhost:8080 starten |
| `npm run docker:down` | Docker-Stack stoppen, Daten bleiben erhalten |
| `npm run docker:reset` | Docker-Stack neu aufsetzen und Testdaten neu laden |
| `npm run docker:images:up` | Fertige Images bauen und starten |
| `npm run clean` | `dist/` löschen |

## Build und Veröffentlichung

```sh
npm run build
```

Erzeugt `public/css/styles.min.css`. Entwicklung und Build verwenden denselben
CSS-Pfad. Vor dem Veröffentlichen ausführen und die Ordner `src` und `public`
mit ihrer Verzeichnisstruktur bereitstellen. Die Startseite ist `src/index/index.html`.

Für den vollständigen Gulp-Build siehe [GULP.md](GULP.md).
Nach `npm run build:dist` die Dist-App prüfen mit:

```sh
npm run serve:dist
```

Dann http://localhost:4173/index/index.html öffnen. `npm run preview` baut Dist
vorher neu.

## Funktionen

| Bereich | Seite | Kurzbeschreibung |
| --- | --- | --- |
| Dashboard | `src/dashboard/` | BMI-Übersicht, Trend und Diagramm |
| Forms | `src/forms/` | Gewicht eingeben und speichern |
| Tabelle | `src/tabels/` | Gespeicherte Einträge |
| Einstellungen | `src/settings/` | Profil, Themes, Passwort, KI-Zugang |
| KI-Chat | `src/ai/` | Fragen zu den gespeicherten App-Daten |

Zuerst Profil und Größe unter **Einstellungen** speichern, danach ein Gewicht unter **Forms** eintragen.

## KI-Assistent

API-Keys und Tokens gehören nicht in den Quellcode und nicht in die Git-Historie.
Zugang in der App unter **Einstellungen → KI-Assistent** speichern: Anbieter,
Basis-URL, Modell und Key. Unterstützt sind OpenRouter, OpenAI, LM Studio und
andere OpenAI-kompatible Dienste. Der Key bleibt verschlüsselt im Browser.

Der Chat sendet personenbezogene App-Daten an die KI. Nur **DSGVO-konforme**
Dienste verwenden. Zum lokalen Testen eignet sich LM Studio.

Einrichtung: [docs/ki-openai-kompatibel.md](docs/ki-openai-kompatibel.md).
Kurzfassung: [src/ai/README.md](src/ai/README.md).

## Datenquelle konfigurieren

In `src/shared/app-settings.js` legt `storageMode` die Datenquelle fest:

- `"local"` (Standard): Einstellungen und Gewichtseinträge im Browser speichern.
- `"db"`: API unter `/api` verwenden (Backend und Weiterleitung erforderlich).

Nach Änderungen die Seite neu laden. Vorhandene Daten werden nicht automatisch
zwischen lokalem Speicher und Datenbank übertragen. Passwortänderungen benötigen
den Datenbankmodus. Der KI-Key bleibt immer nur im Browser.

## Mit Docker starten

Docker Desktop starten, dann im Projektordner:

```sh
npm run docker:up
```

Die App läuft unter http://localhost:8080. Docker verwendet automatisch PostgreSQL
statt Browser-Speicher. Bei einer neuen, leeren Datenbank lädt `docker/init.sql`
ein erfundenes Profil und 52 Wochenmessungen. Danach können Einstellungen und
weitere Gewichte gespeichert werden. Browserdaten werden nicht automatisch
importiert. Es gibt ein gemeinsames Profil, noch keine Benutzeranmeldung oder
Passwortverwaltung. Die Ports sind nur lokal freigegeben; dies ist kein
öffentliches Internet-Deployment.

PostgreSQL ist lokal unter `127.0.0.1:5432` erreichbar. Schema und Testdaten
liegen in `docker/init.sql` und werden bei einer neuen, leeren Datenbank
automatisch angelegt. Für den lokalen Browser-Modus dieselben Werte in
[testdata/weekly-year.json](testdata/weekly-year.json).

```sh
npm run docker:down       # Stoppen, Daten bleiben erhalten
npm run docker:logs       # API- und Stack-Protokoll anzeigen
npm run docker:reset      # Volume löschen und Testdaten neu laden
```

Die Daten liegen dauerhaft im Volume `bmi_postgres_data`. `docker compose down -v`
löscht auch die Datenbank. Node-RED kann optional mit
`docker compose --profile nodered up -d` gestartet werden; die App-API läuft
unabhängig davon im Dienst `api`.

## Fertige Docker-Images lokal starten

```sh
npm run docker:images:up
```

`docker-compose.images.yml` startet ausschließlich fertige Images ohne lokale
Quellcode-Mounts. Für eine Registry können `BMI_IMAGE_PREFIX` (z. B.
`ghcr.io/egj-alex/bmi-tracker`) und `BMI_IMAGE_TAG` gesetzt werden.

## Fertige Docker-Images weitergeben

Mit `sh scripts/export-docker.sh` werden Frontend, API und PostgreSQL als
Image-Paket nach `dist/docker` exportiert. Den gesamten Ordner weitergeben.
Die Empfänger benötigen keinen Quellcode und kein npm; die Startanleitung liegt
in `docker/INSTALL.md`. Das Paket gilt für die Architektur des Build-Rechners.

## Tests

```sh
npm test
```

Playwright prüft die Navigation der Hauptseite. `npm test` installiert bei Bedarf
Chromium und startet Vite auf Port 5173. Sichtbarer Browser: `npm run test:headed`.
Gesamtprüfung: `npm run check`.

## Mitwirken

Arbeitsweise, Forks, Secrets und Pull Requests: [CONTRIBUTING.md](CONTRIBUTING.md).

# Projektstruktur

John - Front Page, Graphen

Jonas - Formulare, Berechnung BMI

Malte - Einstellungen (Dark Mode, Email Adresse, User, PW, PW ändern, Geschlecht, Wunsch BMI)

Jan - KI-Chat über OpenAI-kompatible APIs, Auswertung der gespeicherten Daten

Alex - Datenbanken, Tabelle, API, Docker

Zilke - Hardware besorgen (Raspberry PI 5 4gb, 32gb SD)
