# Gewichtseingabe

Formular zur Eingabe des Körpergewichts in Kilogramm.
Pflichtfeld ab 0,1 kg in Schritten von 0,1 kg; Bestätigung mit „OK“ oder Enter.

Gespeichert wird über `BmiStorage.saveWeight` aus `src/shared/storage.js`
(Browser-Speicher oder `POST /api/weights` mit z. B. `{"weight": 75.5}`).
Vorher unter **Einstellungen** die Körpergröße speichern.

## Styling

`forms.css` nutzt die Farben und Formen von Dashboard und Einstellungen:
graue Eingabefelder mit abgerundeten Ecken, dunkler Button, gedämpfte Texte.
Alle Regeln gelten nur innerhalb von `.weight-page`, damit die in `index.html`
eingebettete Seite keine anderen Styles überschreibt.

## Screenshot
![Gewichtseingabe](image.png)
