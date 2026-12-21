-- Schema und Demo-Daten für die Datenbank bmi_app (auch manuell in pgAdmin ausführbar).
-- Docker führt diese Datei nur bei einer neuen, leeren Datenbank aus.
-- Die Einträge sind erfundene Testdaten: eine Messung pro Woche über ein Jahr.
BEGIN;

CREATE TABLE IF NOT EXISTS app_settings (
    id integer PRIMARY KEY CHECK (id = 1),
    data jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS bmi_entries (
    id serial PRIMARY KEY,
    name varchar(100),
    weight_kg numeric(6,2) NOT NULL,
    height_cm numeric(6,2) NOT NULL,
    bmi numeric(5,2) NOT NULL,
    category varchar(50) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO app_settings (id, data) VALUES (
    1,
    '{"username":"testperson","email":"testperson@example.test","wishBmi":"22","height":"175","age":"34","gender":"diverse","theme":"light"}'::jsonb
)
ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data;

INSERT INTO bmi_entries (name, weight_kg, height_cm, bmi, category, created_at)
SELECT v.name, v.weight_kg, v.height_cm, v.bmi, v.category, v.created_at
FROM (VALUES
    ('testperson', 78.50, 175.00, 25.63, 'Übergewicht', TIMESTAMPTZ '2025-12-29T08:00:00+01:00'),
    ('testperson', 78.65, 175.00, 25.68, 'Übergewicht', TIMESTAMPTZ '2026-01-05T08:00:00+01:00'),
    ('testperson', 78.54, 175.00, 25.65, 'Übergewicht', TIMESTAMPTZ '2026-01-12T08:00:00+01:00'),
    ('testperson', 78.13, 175.00, 25.51, 'Übergewicht', TIMESTAMPTZ '2026-01-19T08:00:00+01:00'),
    ('testperson', 77.68, 175.00, 25.36, 'Übergewicht', TIMESTAMPTZ '2026-01-26T08:00:00+01:00'),
    ('testperson', 77.46, 175.00, 25.29, 'Übergewicht', TIMESTAMPTZ '2026-02-02T08:00:00+01:00'),
    ('testperson', 77.56, 175.00, 25.33, 'Übergewicht', TIMESTAMPTZ '2026-02-09T08:00:00+01:00'),
    ('testperson', 77.75, 175.00, 25.39, 'Übergewicht', TIMESTAMPTZ '2026-02-16T08:00:00+01:00'),
    ('testperson', 77.73, 175.00, 25.38, 'Übergewicht', TIMESTAMPTZ '2026-02-23T08:00:00+01:00'),
    ('testperson', 77.38, 175.00, 25.27, 'Übergewicht', TIMESTAMPTZ '2026-03-02T08:00:00+01:00'),
    ('testperson', 76.91, 175.00, 25.11, 'Übergewicht', TIMESTAMPTZ '2026-03-09T08:00:00+01:00'),
    ('testperson', 76.61, 175.00, 25.02, 'Übergewicht', TIMESTAMPTZ '2026-03-16T08:00:00+01:00'),
    ('testperson', 76.63, 175.00, 25.02, 'Übergewicht', TIMESTAMPTZ '2026-03-23T08:00:00+01:00'),
    ('testperson', 76.83, 175.00, 25.09, 'Übergewicht', TIMESTAMPTZ '2026-03-30T08:00:00+01:00'),
    ('testperson', 76.89, 175.00, 25.11, 'Übergewicht', TIMESTAMPTZ '2026-04-06T08:00:00+01:00'),
    ('testperson', 76.63, 175.00, 25.02, 'Übergewicht', TIMESTAMPTZ '2026-04-13T08:00:00+01:00'),
    ('testperson', 76.16, 175.00, 24.87, 'Normalgewicht', TIMESTAMPTZ '2026-04-20T08:00:00+01:00'),
    ('testperson', 75.78, 175.00, 24.74, 'Normalgewicht', TIMESTAMPTZ '2026-04-27T08:00:00+01:00'),
    ('testperson', 75.72, 175.00, 24.72, 'Normalgewicht', TIMESTAMPTZ '2026-05-04T08:00:00+01:00'),
    ('testperson', 75.89, 175.00, 24.78, 'Normalgewicht', TIMESTAMPTZ '2026-05-11T08:00:00+01:00'),
    ('testperson', 76.02, 175.00, 24.82, 'Normalgewicht', TIMESTAMPTZ '2026-05-18T08:00:00+01:00'),
    ('testperson', 75.85, 175.00, 24.77, 'Normalgewicht', TIMESTAMPTZ '2026-05-25T08:00:00+01:00'),
    ('testperson', 75.42, 175.00, 24.63, 'Normalgewicht', TIMESTAMPTZ '2026-06-01T08:00:00+01:00'),
    ('testperson', 74.98, 175.00, 24.48, 'Normalgewicht', TIMESTAMPTZ '2026-06-08T08:00:00+01:00'),
    ('testperson', 74.82, 175.00, 24.43, 'Normalgewicht', TIMESTAMPTZ '2026-06-15T08:00:00+01:00'),
    ('testperson', 74.95, 175.00, 24.47, 'Normalgewicht', TIMESTAMPTZ '2026-06-22T08:00:00+01:00'),
    ('testperson', 75.13, 175.00, 24.53, 'Normalgewicht', TIMESTAMPTZ '2026-06-29T08:00:00+01:00'),
    ('testperson', 75.05, 175.00, 24.51, 'Normalgewicht', TIMESTAMPTZ '2026-07-06T08:00:00+01:00'),
    ('testperson', 74.67, 175.00, 24.38, 'Normalgewicht', TIMESTAMPTZ '2026-07-13T08:00:00+01:00'),
    ('testperson', 74.21, 175.00, 24.23, 'Normalgewicht', TIMESTAMPTZ '2026-07-20T08:00:00+01:00'),
    ('testperson', 73.95, 175.00, 24.15, 'Normalgewicht', TIMESTAMPTZ '2026-07-27T08:00:00+01:00'),
    ('testperson', 74.02, 175.00, 24.17, 'Normalgewicht', TIMESTAMPTZ '2026-08-03T08:00:00+01:00'),
    ('testperson', 74.21, 175.00, 24.23, 'Normalgewicht', TIMESTAMPTZ '2026-08-10T08:00:00+01:00'),
    ('testperson', 74.23, 175.00, 24.24, 'Normalgewicht', TIMESTAMPTZ '2026-08-17T08:00:00+01:00'),
    ('testperson', 73.93, 175.00, 24.14, 'Normalgewicht', TIMESTAMPTZ '2026-08-24T08:00:00+01:00'),
    ('testperson', 73.45, 175.00, 23.98, 'Normalgewicht', TIMESTAMPTZ '2026-08-31T08:00:00+01:00'),
    ('testperson', 73.11, 175.00, 23.87, 'Normalgewicht', TIMESTAMPTZ '2026-09-07T08:00:00+01:00'),
    ('testperson', 73.09, 175.00, 23.87, 'Normalgewicht', TIMESTAMPTZ '2026-09-14T08:00:00+01:00'),
    ('testperson', 73.28, 175.00, 23.93, 'Normalgewicht', TIMESTAMPTZ '2026-09-21T08:00:00+01:00'),
    ('testperson', 73.38, 175.00, 23.96, 'Normalgewicht', TIMESTAMPTZ '2026-09-28T08:00:00+01:00'),
    ('testperson', 73.16, 175.00, 23.89, 'Normalgewicht', TIMESTAMPTZ '2026-10-05T08:00:00+01:00'),
    ('testperson', 72.70, 175.00, 23.74, 'Normalgewicht', TIMESTAMPTZ '2026-10-12T08:00:00+01:00'),
    ('testperson', 72.30, 175.00, 23.61, 'Normalgewicht', TIMESTAMPTZ '2026-10-19T08:00:00+01:00'),
    ('testperson', 72.19, 175.00, 23.57, 'Normalgewicht', TIMESTAMPTZ '2026-10-26T08:00:00+01:00'),
    ('testperson', 72.35, 175.00, 23.62, 'Normalgewicht', TIMESTAMPTZ '2026-11-02T08:00:00+01:00'),
    ('testperson', 72.50, 175.00, 23.67, 'Normalgewicht', TIMESTAMPTZ '2026-11-09T08:00:00+01:00'),
    ('testperson', 72.38, 175.00, 23.63, 'Normalgewicht', TIMESTAMPTZ '2026-11-16T08:00:00+01:00'),
    ('testperson', 71.96, 175.00, 23.50, 'Normalgewicht', TIMESTAMPTZ '2026-11-23T08:00:00+01:00'),
    ('testperson', 71.51, 175.00, 23.35, 'Normalgewicht', TIMESTAMPTZ '2026-11-30T08:00:00+01:00'),
    ('testperson', 71.31, 175.00, 23.28, 'Normalgewicht', TIMESTAMPTZ '2026-12-07T08:00:00+01:00'),
    ('testperson', 71.41, 175.00, 23.32, 'Normalgewicht', TIMESTAMPTZ '2026-12-14T08:00:00+01:00'),
    ('testperson', 71.59, 175.00, 23.38, 'Normalgewicht', TIMESTAMPTZ '2026-12-21T08:00:00+01:00')) AS v(name, weight_kg, height_cm, bmi, category, created_at)
WHERE NOT EXISTS (SELECT 1 FROM bmi_entries);

COMMIT;
