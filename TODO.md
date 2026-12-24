# NEXORA – To-do / Roadmap

## Support-System (geplant)

- [ ] **Eigene Support-Seite auf der NEXORA-Website**
  - Einheitliches NEXORA-Design und derselbe Header wie auf der Startseite.
  - Support-Formular mit Betreff, Kategorie, Nachricht und optionalen Anhängen.
  - Angemeldete Nutzer werden automatisch zugeordnet; Gäste können optional Kontaktangaben hinterlassen.
  - Nach dem Absenden eine Ticketnummer und eine Bestätigung anzeigen.

- [ ] **Discord-Anbindung**
  - Neue Support-Anfragen automatisch in einen privaten Discord-Supportbereich bzw. Support-Kanal senden.
  - Ticketdaten übersichtlich als Embed mit Ticketnummer, Nutzer, Kategorie, Betreff, Nachricht und Zeitstempel anzeigen.
  - Keine vertraulichen Ticketinhalte in öffentliche Kanäle posten.

- [ ] **Discord-Ticketverwaltung als Terminal-/Command-Center**
  - Slash-Commands zum Auflisten und Öffnen von Tickets.
  - Tickets claimen und wieder freigeben.
  - Status verwalten: Offen, In Bearbeitung, Wartet auf Nutzer, Gelöst / Geschlossen.
  - Interne Notizen für das Team.
  - Antworten an den Nutzer direkt über Discord senden und auf der Website im Ticketverlauf speichern.
  - Ticket schließen und bei Bedarf wieder öffnen.
  - Aktionen mit Bearbeiter und Zeitstempel protokollieren.

- [ ] **Backend und Sicherheit**
  - Tickets und Nachrichten dauerhaft in Supabase speichern.
  - Private Admin-/Support-Berechtigungen über Discord-Rollen bzw. erlaubte Discord-User-IDs prüfen.
  - Supabase Service-Role-Key ausschließlich serverseitig als Secret verwenden.
  - Serverseitige Validierung, Spam-Schutz und Rate-Limits.
  - Nutzer dürfen nur ihre eigenen Tickets und Antworten sehen; Support-Team erhält Zugriff gemäß Berechtigung.
  - Anhänge auf erlaubte Dateitypen und Größen begrenzen.

- [ ] **Verknüpfung Website ↔ Discord**
  - Neue Website-Tickets erscheinen automatisch im Discord-Supportbereich.
  - Discord-Antworten und Statusänderungen werden im Website-Ticketverlauf sichtbar.
  - Nutzer erhalten eine Bestätigung bzw. Statusmeldung, wenn auf ihr Ticket geantwortet oder es aktualisiert wird.

## Weitere Shop-Arbeiten

- [ ] Produktdetailseite und gemeinsames Header-/Navigationslayout auf Desktop und Mobilgeräten live testen.
- [ ] Produktkauf- und Downloadablauf fertigstellen und testen.
- [ ] Discord-Shop-Bot und Supabase-Funktionen Ende-zu-Ende testen.
