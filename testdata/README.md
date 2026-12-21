# Testdaten

`weekly-year.json` enthält erfundene Profildaten und 52 Gewichtsmessungen,
eine pro Woche vom 29.12.2025 bis 21.12.2026.

Für den lokalen Browser-Modus die Werte in `localStorage` übernehmen:

- `bmi-tracker:settings` = `settings`
- `bmi-tracker:entries` = `entries`
- `bmi-tracker:theme` = `light`

Im Docker-Modus liegen dieselben Werte in `docker/init.sql`. Die Datei wird
nur bei einer neuen, leeren PostgreSQL-Datenbank ausgeführt. Für einen
Neuaufbau mit den Testdaten das Volume löschen, z. B. `docker compose down -v`.
