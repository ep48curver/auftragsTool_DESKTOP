NEU: Budget monatlich
====================
Der bestehende Tab "Budget" bleibt funktional unveraendert.
Im Budget-Menue gibt es jetzt den zweiten Tab "Budget monatlich".

- Monatsnavigation mit Auswahl und Pfeiltasten
- Buchungen des gewaehlten Monats in den vorhandenen Kontokategorien
- Anfangssaldo, Monatsbewegung und Endsaldo
- Salden pro Kassa-/Belegkreis bis zum Monatsende
- Tabelle und SVG-Diagramm fuer 18 Monate (aktueller Monat + 17 Monate)
- Ausschliesslich bereits in der Datenbank gespeicherte Buchungen
- Belegkreisfilter aus der bestehenden Budgetansicht wird uebernommen
- Alle Datenbankabfragen sind SELECT; kein Schema und keine Buchung wird geaendert

Geaenderte Dateien:
  index.html
  src/components/sections/budget.html
Neue Dateien:
  src/js/budget-monthly.js
  src/css/budget-monthly.css

Wichtig: Diese Version wurde statisch geprueft und die SQL-Abfrage
an der beigefuegten Datenbank getestet. Eine vollstaendige
Electron-GUI-Laufzeitpruefung war hier nicht moeglich.
