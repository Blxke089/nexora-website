const token = process.env.DISCORD_BOT_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;
const guildId = process.env.DISCORD_GUILD_ID;
if (!token || !clientId || !guildId) throw new Error("DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID und DISCORD_GUILD_ID müssen gesetzt sein.");

const product = {
  name: "product",
  description: "NEXORA Shop-Verwaltung",
  options: [
    { type: 1, name: "add", description: "Produkt als Entwurf anlegen", options: [
      { type: 3, name: "name", description: "Produktname", required: true, max_length: 90 },
      { type: 3, name: "category", description: "Bestehende Kategorie auswählen oder neue eingeben", required: true, max_length: 50, autocomplete: true },
      { type: 10, name: "price", description: "Preis in EUR", required: true, min_value: 0, max_value: 100000 },
      { type: 3, name: "description", description: "Produktbeschreibung", required: true, max_length: 900 },
      { type: 11, name: "image", description: "Produktbild (PNG, JPG oder WEBP)", required: true }
    ]},
    { type: 1, name: "edit", description: "Produktdetails bearbeiten", options: [
      { type: 3, name: "id", description: "Produkt auswählen", required: true, autocomplete: true },
      { type: 3, name: "name", description: "Neuer Produktname", required: false, max_length: 90 },
      { type: 3, name: "category", description: "Neue Kategorie", required: false, max_length: 50, autocomplete: true },
      { type: 10, name: "price", description: "Preis in EUR", required: false, min_value: 0, max_value: 100000 },
      { type: 3, name: "description", description: "Kurzbeschreibung", required: false, max_length: 900 },
      { type: 3, name: "long_description", description: "Ausführliche Beschreibung", required: false, max_length: 1000 },
      { type: 3, name: "image_url", description: "Hauptbild-URL (HTTPS)", required: false, max_length: 500 },
      { type: 3, name: "gallery_urls", description: "Weitere Bild-URLs, eine pro Zeile", required: false, max_length: 1000 },
      { type: 3, name: "features", description: "Features, durch Kommas getrennt", required: false, max_length: 1000 },
      { type: 3, name: "requirements", description: "Voraussetzungen, durch Kommas getrennt", required: false, max_length: 1000 },
      { type: 3, name: "version", description: "Produktversion", required: false, max_length: 30 },
      { type: 3, name: "download_url", description: "Download-URL (HTTPS)", required: false, max_length: 500 },
      { type: 3, name: "payment_url", description: "Kauf-URL (HTTPS)", required: false, max_length: 500 }
    ]},
    { type: 1, name: "list", description: "Produkte und Status anzeigen" },
    ...["publish", "unpublish"].map((name) => ({ type: 1, name, description: name === "publish" ? "Produkt veröffentlichen" : "Produkt aus dem Shop nehmen", options: [{ type: 3, name: "id", description: "Produkt auswählen", required: true, autocomplete: true }] })),
    { type: 1, name: "delete", description: "Produkt anhand von Name, ID oder Kategorie löschen", options: [
      { type: 3, name: "name", description: "Produktname (optional)", required: false, max_length: 90, autocomplete: true },
      { type: 3, name: "id", description: "Product ID (optional)", required: false, max_length: 36, autocomplete: true },
      { type: 3, name: "category", description: "Kategorie (optional)", required: false, max_length: 50, autocomplete: true }
    ] }
  ]
};
const category = {
  name: "category",
  description: "NEXORA Kategorien / Produktordner verwalten",
  options: [
    { type: 1, name: "list", description: "Alle vorhandenen Kategorien anzeigen" },
    { type: 1, name: "create", description: "Neuen Kategorie-Ordner erstellen", options: [
      { type: 3, name: "name", description: "Name der neuen Kategorie", required: true, min_length: 2, max_length: 50 }
    ]},
    { type: 1, name: "delete", description: "Leeren Kategorie-Ordner löschen", options: [
      { type: 3, name: "name", description: "Kategoriename oder Suchtext (optional)", required: false, max_length: 50 },
      { type: 3, name: "category", description: "Kategorie aus der Liste auswählen (optional)", required: false, max_length: 50, autocomplete: true }
    ]},
    { type: 1, name: "edit", description: "Kategorie-Ordner bearbeiten", options: [
      { type: 3, name: "category", description: "Vorhandene Kategorie auswählen", required: true, max_length: 50, autocomplete: true },
      { type: 3, name: "name", description: "Neuer Kategoriename", required: false, min_length: 2, max_length: 50 },
      { type: 3, name: "description", description: "Kategorie-Beschreibung", required: false, max_length: 300 },
      { type: 3, name: "image_url", description: "Bild-URL (HTTPS)", required: false, max_length: 500 },
      { type: 4, name: "sort_order", description: "Sortierreihenfolge (kleiner = weiter oben)", required: false, min_value: 0, max_value: 10000 }
    ]}
  ]
};
const url = `https://discord.com/api/v10/applications/${clientId}/guilds/${guildId}/commands`;
const response = await fetch(url, { method: "PUT", headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" }, body: JSON.stringify([product, category]) });
const body = await response.json();
if (!response.ok) throw new Error(JSON.stringify(body));
console.log("NEXORA /product Befehle wurden registriert.");
