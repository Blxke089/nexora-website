# NEXORA – To-do / Roadmap

## Support-System (geplant)

### Website: Support-Bereich wie ein eigener Shop-Bereich
- [ ] **Eigenen Menüpunkt „Support“ in die einheitliche NEXORA-Headerleiste aufnehmen** – neben „Produkte“, auf allen relevanten Seiten.
- [ ] Eigene Support-Übersichtsseite mit „Meine Tickets“, Ticket erstellen und Statusübersicht.
- [ ] Eigenständige Ticket-Detailseite pro Ticket (z. B. `/ticket.html?id=...`) – am Aufbau des Referenz-Screenshots orientiert:
  - Ticketnummer, Betreff, Kategorie/Abteilung, Erstellungsdatum, letzte Antwort und Status-Badge.
  - Hinweis-/Statusbanner, z. B. „Ticket erstellt“, „Wartet auf dich“ oder „In Bearbeitung“.
  - Bereich „Ursprüngliche Anfrage“ mit Name, Zeitstempel und Nachricht.
  - Chronologischer Antwortverlauf mit Support-Mitarbeiter, Rolle/Name, Zeitstempel und Nachrichten.
  - Antwort-Editor mit optionalen Anhängen und „Antwort senden“.
  - Nutzer kann Ticket als gelöst markieren; Support kann es schließen oder wieder öffnen.
- [ ] Ticket-Erstellungsformular mit Betreff, Kategorie, ausführlicher Problembeschreibung und optionalen Anhängen.
- [ ] Angemeldete NEXORA-Nutzer automatisch zuordnen; nach dem Erstellen Ticketnummer und Bestätigung anzeigen.
- [ ] Alle Support-Seiten verwenden den NEXORA-Look (Blau/Violett/Cyan) und exakt dieselbe Header-/Navigationsstruktur wie die Startseite; responsive für Desktop und Mobilgeräte.

### Discord: Benachrichtigung und Ticket-Bearbeitung
- [ ] Bei jedem neuen Ticket automatisch eine Nachricht in einem privaten Discord-Support-Kanal posten.
- [ ] Discord-Nachricht enthält Ticketnummer, Ersteller (NEXORA-Account/Discord-Verknüpfung), Betreff, Kategorie, vollständige Problembeschreibung, Erstellungszeit und aktuellen Status.
- [ ] In der Discord-Nachricht zwei direkte Aktionen/Links bereitstellen:
  - **„Ticket claimen“** – weist das Ticket dem klickenden Support-Mitarbeiter zu und aktualisiert den Status.
  - **„Ticket öffnen“** – öffnet genau die Ticket-Detailseite auf der NEXORA-Website, damit das Team dort den Verlauf lesen und antworten kann.
- [ ] Nach Claim wird in Discord sichtbar, wer das Ticket übernommen hat; doppelte Claims verhindern bzw. kontrolliert neu zuweisen.
- [ ] Antworten, die Support-Mitarbeiter auf der Website schreiben, werden im Discord-Ticket-Thread/Kanal gemeldet.
- [ ] Optional auch Antworten aus Discord als Ticket-Antwort speichern und auf der Website anzeigen.

### Support-Team: Ticket-Konsole
- [ ] Discord-Slash-Commands zum Auflisten, Suchen und Öffnen von Tickets.
- [ ] Tickets claimen, freigeben und einem anderen Mitarbeiter zuweisen.
- [ ] Status verwalten: Offen, In Bearbeitung, Wartet auf Nutzer, Gelöst / Geschlossen.
- [ ] Interne Notizen, die nur das Support-Team sehen kann.
- [ ] Bearbeiter, Statuswechsel und Antworten mit Zeitstempel protokollieren.

### Backend und Sicherheit
- [ ] Tickets und Nachrichten dauerhaft in Supabase speichern.
- [ ] Support-Team-Zugriff über erlaubte Discord-Rollen bzw. Discord-User-IDs prüfen.
- [ ] Supabase Service-Role-Key ausschließlich serverseitig als Secret verwenden.
- [ ] Serverseitige Validierung, Spam-Schutz und Rate-Limits.
- [ ] Nutzer dürfen nur eigene Tickets und Antworten sehen; Support-Team erhält Zugriff gemäß Berechtigung.
- [ ] Anhänge auf erlaubte Dateitypen und Größen begrenzen.
- [ ] Private Ticketdaten niemals in öffentliche Discord-Kanäle posten.

## Weitere Shop-Arbeiten

- [ ] Produktdetailseite und gemeinsames Header-/Navigationslayout auf Desktop und Mobilgeräten live testen.
- [ ] Produktkauf- und Downloadablauf fertigstellen und testen.
- [ ] Discord-Shop-Bot und Supabase-Funktionen Ende-zu-Ende testen.


## Weitere geplante Website-Funktionen

- [ ] **NEXORA AI Assistant als schwebender Button**
  - Runder, schwebender Button unten rechts auf den Website-Seiten.
  - Beim Anklicken öffnet sich ein kompakter AI-Chat direkt auf der Website.
  - Chat-Fenster im NEXORA-Design, mobilfreundlich und jederzeit schließbar.
  - Später mit einer geeigneten KI-Schnittstelle verbinden; keine API-Schlüssel im Frontend hinterlegen.

- [ ] **Support schnell erreichbar machen**
  - Support-Einstieg auch im AI-Chat bzw. über den schwebenden Button anbieten.
  - Nutzer bei Bedarf zum geplanten NEXORA-Ticketbereich weiterleiten.
  - AI-Assistent darf keine Support-Tickets als erfolgreich erstellt ausgeben, bevor das Backend dies bestätigt.

- [ ] **NEXORA Update-/Changelog-Bereich**
  - Eigener Bereich für größere Website-, Shop- und System-Updates.
  - Pro Eintrag Datum, Versionsnummer, Titel und verständliche Beschreibung der Änderungen.
  - Größere Updates optisch hervorheben; kleinere Änderungen optional gruppieren.
  - Später möglichst einfach pflegbar, ohne jedes Mal das komplette Frontend ändern zu müssen.


## Download-Pakete und schnellerer Support

- [ ] **README in jedem Produkt-Download**
  - Jedem herunterladbaren Produktpaket automatisch eine gut sichtbare `README.txt` oder `README.md` beilegen.
  - Produktname und eindeutige NEXORA-Produkt-ID eintragen.
  - Version, Kauf-/Download- bzw. Bestellreferenz soweit verfügbar und Installationshinweise aufführen.
  - Kompatibilität, Voraussetzungen und wichtige Hinweise dokumentieren.
  - Support-Link und kurze Anleitung ergänzen, welche Angaben bei einer Support-Anfrage benötigt werden.
  - README beim Erstellen/Aktualisieren des Download-Pakets automatisch aus den Produktdaten generieren, damit die Produkt-ID immer stimmt.
  - Keine geheimen Schlüssel, Tokens oder privaten Kundendaten in die README schreiben.
- [ ] **Support schneller machen**
  - Ticketformular soll Produkt-ID und Produktname erfassen können; bei eingeloggten Käufern möglichst automatisch zuordnen.
  - Discord-Ticketbenachrichtigung soll Produkt-ID, Produktversion und Bestellreferenz anzeigen, sofern vorhanden.

## Download-Voraussetzungen (geplant)

- [ ] Beim Klick auf „Download“ serverseitig prüfen, ob der Nutzer im NEXORA-Webkonto angemeldet ist und Mitglied im NEXORA-Discord-Server ist.
- [ ] Fehlt die Website-Anmeldung, ein NEXORA-Modal anzeigen, das erklärt, dass ein Login erforderlich ist, mit direktem Link zum Anmelden.
- [ ] Fehlt die Discord-Mitgliedschaft, im Modal einen klaren „Discord beitreten“-Button mit dem NEXORA-Einladungslink anzeigen.
- [ ] Fehlen beide Voraussetzungen, beide Hinweise gemeinsam anzeigen.
- [ ] Download erst freigeben, wenn beide Prüfungen erfolgreich sind; die Prüfung darf nicht nur im Frontend stattfinden.
