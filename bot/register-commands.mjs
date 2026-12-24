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
    { type: 1, name: "list", description: "Produkte und Status anzeigen" },
    ...["publish", "unpublish", "delete"].map((name) => ({ type: 1, name, description: name === "publish" ? "Produkt veröffentlichen" : name === "unpublish" ? "Produkt aus dem Shop nehmen" : "Produkt endgültig löschen", options: [{ type: 3, name: "id", description: "Produkt anhand Name und Kategorie auswählen", required: true, autocomplete: true }] }))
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
      { type: 3, name: "name", description: "Kategorie aus der Liste auswählen", required: true, min_length: 2, max_length: 50, autocomplete: true }
    ]}
  ]
};
const url = `https://discord.com/api/v10/applications/${clientId}/guilds/${guildId}/commands`;
const response = await fetch(url, { method: "PUT", headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" }, body: JSON.stringify([product, category]) });
const body = await response.json();
if (!response.ok) throw new Error(JSON.stringify(body));
console.log("NEXORA /product Befehle wurden registriert.");
