-- NEXORA public roadmap
create table if not exists public.roadmap_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  icon text not null default '✦',
  status text not null default 'planned' check (status in ('done','updating','planned')),
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.roadmap_items enable row level security;
drop policy if exists "Public can read visible roadmap items" on public.roadmap_items;
create policy "Public can read visible roadmap items"
  on public.roadmap_items for select
  using (is_visible = true);

insert into public.roadmap_items (title,description,icon,status,sort_order) values
('NEXORA Plattform & Basis','Grundstruktur der Website, Navigation, Hosting und zentrale Plattformbereiche.','🚀','done',10),
('Benutzerkonten & Discord-Login','Anmeldung, Profil-Grundlage und Discord-OAuth.','👤','done',20),
('Shop-Kategorien & Produktkatalog','Hauptkategorien, Unterkategorien und dynamischer Produktkatalog.','🗂️','done',30),
('Discord-Shop-Bot','Produkte und Kategorien direkt über Discord erstellen, bearbeiten, veröffentlichen und verwalten.','🤖','done',40),
('Produktdetailseiten','Produktseiten mit Galerie, Beschreibung, Features, Anforderungen und Installationshinweisen.','🛍️','updating',50),
('Geschützte Downloads','Login- und Discord-Mitgliedschaft serverseitig prüfen und echte Produktdateien ausliefern.','🔐','updating',60),
('Produktverwaltung erweitern','Alle Produktdetails und Dateien direkt beim Erstellen oder Bearbeiten über den Discord-Bot pflegen.','🧩','updating',70),
('README & Produktversionen','Automatische README-Dateien, Versionsnummern und Kompatibilitätsangaben je Produkt.','📦','planned',80),
('Zahlungen & Bestellungen','PayPal-Zahlungen, sichere Zahlungsprüfung, automatische Freischaltung und Bestellhistorie.','💳','planned',90),
('Persönlicher Kundenbereich','Profil verbessern, verbundene Konten, Produktbibliothek sowie Kauf- und Downloadhistorie.','🧑‍💻','planned',100),
('Support-Tickets','Website-Tickets mit Discord-Benachrichtigungen, Claim-Funktion und Antwortverlauf.','🎫','planned',110),
('NEXORA AI Assistant','Schwebender KI-Assistent mit Hilfe zu Produkten und Support.','✨','planned',120),
('Changelog & Updates','Öffentlicher Update-Bereich mit Versionen und nachvollziehbaren Änderungen.','📝','planned',130),
('Performance & Qualität','Desktop- und Mobile-Tests, Ladezeitoptimierung, Sicherheit und vollständiger End-to-End-Test.','⚡','planned',140)
on conflict do nothing;
