# BMI Tracker mit Docker starten

## 1. Voraussetzungen und Dateien

Docker Desktop installieren und starten (unter Linux: Docker Engine mit Compose).
Das Paket muss zur Prozessorarchitektur passen: `aarch64`/`arm64` für Apple
Silicon und ARM-Geräte, `x86_64`/`amd64` für die meisten Windows-/Linux-PCs.

Den gesamten Exportordner kopieren und diese Struktur beibehalten:

```text
bmi-tracker-aarch64.tar
compose.yml
INSTALL.md
docker/
  init.sql
```

Das Archiv enthält Frontend, API und PostgreSQL 16. Beim ersten Start einer
leeren Datenbank lädt `docker/init.sql` ein erfundenes Demo-Profil und 52
Wochenmessungen. Eigene Messwerte gehören nicht ins Exportpaket.

## 2. Images laden

Ein Terminal (unter Windows z. B. PowerShell) im Exportordner öffnen:

```sh
docker load -i bmi-tracker-aarch64.tar
docker image ls
```

Den Archivnamen bei einer anderen Architektur entsprechend anpassen.
Danach sollten `bmi-tracker-frontend:latest`, `bmi-tracker-api:latest` und
`postgres:16` vorhanden sein.

## 3. App starten

```sh
docker compose up -d --wait
docker compose ps
```

App im Browser öffnen: http://localhost:8080
Zuerst unter Einstellungen das Profil mit Körpergröße speichern, danach Gewicht
eingeben. Es gibt ein gemeinsames Profil ohne Benutzeranmeldung.

Bei belegten Ports im Exportordner eine Datei namens `.env` anlegen:

```dotenv
BMI_PORT=18080
BMI_DB_PORT=15432
BMI_DB_PASSWORD=bmi_password
```

Anschließend erneut `docker compose up -d --wait` ausführen. Die App ist dann
unter http://localhost:18080 erreichbar und PostgreSQL auf Port 15432.
Ein geändertes Datenbankpasswort wird bei der ersten Initialisierung gesetzt;
bei vorhandenen Daten ändert die `.env` das gespeicherte Passwort nicht.

## 4. Datenbank direkt öffnen (pgAdmin, DBeaver oder psql)

In pgAdmin einen Server registrieren bzw. in DBeaver eine PostgreSQL-Verbindung
mit folgenden Daten anlegen:

| Feld | Wert |
| --- | --- |
| Host | `127.0.0.1` |
| Port | `5432` (oder `BMI_DB_PORT` aus `.env`) |
| Datenbank / Maintenance database | `bmi_app` |
| Benutzer | `bmi_user` |
| Passwort | `bmi_password` (oder `BMI_DB_PASSWORD` aus `.env`) |

Die Verbindung gilt für einen Client auf demselben Rechner. Die Datenbank ist
über den veröffentlichten Port nur lokal erreichbar.
In pgAdmin: **Databases → bmi_app → Schemas → public → Tables**.
Dort liegen `app_settings` (Profil als JSON) und `bmi_entries` (Gewicht/BMI).
Mit Rechtsklick auf eine Tabelle und **View/Edit Data → All Rows** Daten ansehen.

Ohne zusätzlich installierten Client direkt im Container öffnen:

```sh
docker compose exec db psql -U bmi_user -d bmi_app
```

In der psql-Konsole:

```sql
\dt
SELECT * FROM app_settings;
SELECT * FROM bmi_entries ORDER BY created_at DESC;
\q
```

## 5. SQL-Init-Datei

`docker/init.sql` erstellt die Tabellen automatisch beim ersten Start einer
leeren PostgreSQL-Datenbank und legt erfundene Testdaten an: ein Profil und
52 Wochenmessungen. Bei vorhandenen Docker-Volumes wird die Datei nicht erneut
ausgeführt. Ein erneutes Einspielen der Einträge erfolgt nur, wenn
`bmi_entries` noch leer ist.

Bei Bedarf manuell ausführen (bestehende Tabellen und Daten bleiben erhalten):

```sh
docker compose exec db psql -v ON_ERROR_STOP=1 -U bmi_user -d bmi_app -f /docker-entrypoint-initdb.d/01-init.sql
```

Alternativ in pgAdmin die Datenbank `bmi_app` auswählen, das **Query Tool** öffnen,
`docker/init.sql` laden und ausführen. Eine SQL-Datei verbindet pgAdmin nicht
automatisch; dazu die Verbindungsdaten aus Abschnitt 4 verwenden.

## 6. Stoppen und Fehler prüfen

```sh
docker compose down
docker compose logs --tail=100
```

Die Daten bleiben beim Stoppen im Docker-Volume erhalten.
**`docker compose down -v` löscht die Datenbank dauerhaft.**

## Export aus dem Quellprojekt erstellen

Bei laufendem Docker im Projektordner:

```sh
sh scripts/export-docker.sh
```

Der vollständige weitergebbare Ordner liegt danach unter `dist/docker`.
Beim Start direkt aus dem Quellprojekt statt aus dem Exportordner lautet der
Befehl `docker compose -f docker-compose.images.yml up -d --wait`; die oben
beschriebenen Images müssen dafür bereits gebaut oder geladen sein.
