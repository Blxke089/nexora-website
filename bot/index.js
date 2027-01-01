import {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, Client, EmbedBuilder,
  GatewayIntentBits, REST, Routes, SlashCommandBuilder
} from "discord.js";

const required = ["DISCORD_BOT_TOKEN", "DISCORD_CLIENT_ID", "DISCORD_GUILD_ID", "NEXORA_ADMIN_DISCORD_IDS", "NEXORA_API_URL", "NEXORA_BOT_API_SECRET"];
for (const key of required) if (!process.env[key]) throw new Error(`Missing environment variable: ${key}`);

const admins = new Set(process.env.NEXORA_ADMIN_DISCORD_IDS.split(",").map(x => x.trim()).filter(Boolean));
const apiUrl = process.env.NEXORA_API_URL.replace(/\/$/, "");
const guildId = process.env.DISCORD_GUILD_ID;
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const imageOption = (option, description, required = false) => option.setName("image").setDescription(description).setRequired(required);
const productCommand = new SlashCommandBuilder().setName("product").setDescription("NEXORA Shop-Verwaltung")
  .addSubcommand(s => s.setName("add").setDescription("Produkt als Entwurf anlegen")
    .addStringOption(o => o.setName("name").setDescription("Produktname").setRequired(true).setMaxLength(90))
    .addStringOption(o => o.setName("category").setDescription("Unterkategorie").setRequired(true).setMaxLength(50).setAutocomplete(true))
    .addNumberOption(o => o.setName("price").setDescription("Preis in EUR").setRequired(true).setMinValue(0).setMaxValue(100000))
    .addStringOption(o => o.setName("description").setDescription("Produktbeschreibung").setRequired(true).setMaxLength(900))
    .addAttachmentOption(o => imageOption(o, "Produktbild direkt hochladen", true)))
  .addSubcommand(s => s.setName("edit").setDescription("Produktbild ersetzen")
    .addStringOption(o => o.setName("id").setDescription("Produkt-ID").setRequired(true))
    .addAttachmentOption(o => imageOption(o, "Neues Produktbild", true)))
  .addSubcommand(s => s.setName("list").setDescription("Produkte und Status anzeigen"))
  .addSubcommand(s => s.setName("publish").setDescription("Produkt veröffentlichen").addStringOption(o => o.setName("id").setDescription("Produkt-ID").setRequired(true)))
  .addSubcommand(s => s.setName("unpublish").setDescription("Produkt aus dem Shop nehmen").addStringOption(o => o.setName("id").setDescription("Produkt-ID").setRequired(true)))
  .addSubcommand(s => s.setName("delete").setDescription("Produkt löschen").addStringOption(o => o.setName("id").setDescription("Produkt-ID").setRequired(true)));

const categoryCommand = new SlashCommandBuilder().setName("category").setDescription("NEXORA Unterkategorien verwalten")
  .addSubcommand(s => s.setName("list").setDescription("Alle Unterkategorien anzeigen"))
  .addSubcommand(s => s.setName("create").setDescription("Unterkategorie erstellen")
    .addStringOption(o => o.setName("name").setDescription("Name").setRequired(true).setMaxLength(50))
    .addStringOption(o => o.setName("top_category").setDescription("Übergeordnete Hauptkategorie").setRequired(true).setMaxLength(50).setAutocomplete(true))
    .addAttachmentOption(o => imageOption(o, "Kategorie-Bild direkt hochladen")))
  .addSubcommand(s => s.setName("edit").setDescription("Unterkategorie bearbeiten")
    .addStringOption(o => o.setName("category").setDescription("Bisheriger Kategoriename").setRequired(true).setMaxLength(50).setAutocomplete(true))
    .addStringOption(o => o.setName("name").setDescription("Neuer Name").setMaxLength(50))
    .addStringOption(o => o.setName("top_category").setDescription("Neue Hauptkategorie").setMaxLength(50))
    .addStringOption(o => o.setName("description").setDescription("Beschreibung").setMaxLength(300))
    .addIntegerOption(o => o.setName("sort_order").setDescription("Sortierung").setMinValue(0).setMaxValue(10000))
    .addAttachmentOption(o => imageOption(o, "Neues Kategorie-Bild direkt hochladen")))
  .addSubcommand(s => s.setName("delete").setDescription("Leere Unterkategorie löschen").addStringOption(o => o.setName("name").setDescription("Kategoriename").setRequired(true).setMaxLength(50).setAutocomplete(true)));

const topcategoryCommand = new SlashCommandBuilder().setName("topcategory").setDescription("NEXORA Hauptkategorien verwalten")
  .addSubcommand(s => s.setName("list").setDescription("Alle Hauptkategorien anzeigen"))
  .addSubcommand(s => s.setName("create").setDescription("Hauptkategorie erstellen")
    .addStringOption(o => o.setName("name").setDescription("Name").setRequired(true).setMaxLength(50))
    .addStringOption(o => o.setName("description").setDescription("Beschreibung").setMaxLength(300))
    .addIntegerOption(o => o.setName("sort_order").setDescription("Sortierung").setMinValue(0).setMaxValue(10000))
    .addAttachmentOption(o => imageOption(o, "Hauptkategorie-Bild direkt hochladen")))
  .addSubcommand(s => s.setName("edit").setDescription("Hauptkategorie bearbeiten")
    .addStringOption(o => o.setName("category").setDescription("Bisheriger Name").setRequired(true).setMaxLength(50).setAutocomplete(true))
    .addStringOption(o => o.setName("name").setDescription("Neuer Name").setMaxLength(50))
    .addStringOption(o => o.setName("description").setDescription("Beschreibung").setMaxLength(300))
    .addIntegerOption(o => o.setName("sort_order").setDescription("Sortierung").setMinValue(0).setMaxValue(10000))
    .addAttachmentOption(o => imageOption(o, "Neues Hauptkategorie-Bild direkt hochladen")))
  .addSubcommand(s => s.setName("set_image").setDescription("Nur das Bild einer Hauptkategorie ändern")
    .addStringOption(o => o.setName("category").setDescription("Hauptkategorie").setRequired(true).setMaxLength(50).setAutocomplete(true))
    .addAttachmentOption(o => imageOption(o, "Neues Hauptkategorie-Bild hochladen").setRequired(true)))
  .addSubcommand(s => s.setName("delete").setDescription("Leere Hauptkategorie löschen")
    .addStringOption(o => o.setName("category").setDescription("Hauptkategoriename").setRequired(true).setMaxLength(50).setAutocomplete(true)));

async function api(action, payload = {}) {
  const response = await fetch(apiUrl, { method: "POST", headers: {
    "content-type": "application/json", "x-nexora-bot-secret": process.env.NEXORA_BOT_API_SECRET
  }, body: JSON.stringify({ action, ...payload }) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Backend error (${response.status})`);
  return result;
}
function isSafeImage(file) {
  return !!file && ["image/png", "image/jpeg", "image/webp"].includes(file.contentType)
    && file.size > 0 && file.size <= 8 * 1024 * 1024 && file.url.startsWith("https://");
}
function imagePayload(file) {
  if (!file) return undefined;
  if (!isSafeImage(file)) throw new Error("Bitte PNG, JPG oder WEBP bis maximal 8 MB hochladen.");
  return { url: file.url, content_type: file.contentType, size: file.size, name: file.name };
}
function productPreview(p) {
  return new EmbedBuilder().setColor(0x916bff).setTitle(p.name).setDescription(p.description)
    .addFields({ name: "Kategorie", value: p.category, inline: true },
      { name: "Preis", value: `${Number(p.price).toFixed(2).replace(".", ",")} €`, inline: true },
      { name: "Status", value: "Entwurf – noch nicht im Shop", inline: true },
      { name: "Produkt-ID", value: String(p.id) })
    .setImage(p.image_url).setFooter({ text: "NEXORA Shop • Vorschau vor Veröffentlichung" });
}
function categoryPayload(interaction, currentName = null) {
  const name = interaction.options.getString("name")?.trim() || currentName;
  const payload = { name, current_name: currentName };
  const topCategory = interaction.options.getString("top_category");
  const description = interaction.options.getString("description");
  const sortOrder = interaction.options.getInteger("sort_order");
  // Only send fields the admin actually changed. This allows image-only edits
  // and prevents blank defaults from overwriting existing category metadata.
  if (topCategory !== null) payload.top_category = topCategory.trim();
  if (description !== null) payload.description = description;
  if (sortOrder !== null) payload.sort_order = sortOrder;
  return payload;
}

client.once("ready", async () => {
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_BOT_TOKEN);
  await rest.put(Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, guildId), {
    body: [productCommand, categoryCommand, topcategoryCommand].map(c => c.toJSON())
  });
  console.log(`NEXORA Shop Bot online as ${client.user.tag}; all shop commands registered.`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isAutocomplete() && !interaction.isChatInputCommand() && !interaction.isButton()) return;
  if (interaction.isChatInputCommand()) console.log(`[COMMAND] ${interaction.commandName} ${interaction.options.getSubcommand(false) || ""} by ${interaction.user.id}`);
  if (!admins.has(interaction.user.id)) {
    const message = "⛔ Du bist nicht für die NEXORA-Shopverwaltung freigeschaltet.";
    if (interaction.deferred || interaction.replied) return interaction.followUp({ content: message, ephemeral: true });
    return interaction.reply({ content: message, ephemeral: true });
  }
  try {
    if (interaction.isAutocomplete()) {
      const focused = interaction.options.getFocused(true);
      const actor_discord_id = interaction.user.id;
      let values = [];
      if (interaction.commandName === "product" && focused.name === "category") {
        const r = await api("list_categories", { actor_discord_id });
        values = (r.categories || []).map(x => x.name);
      } else if (interaction.commandName === "category" && focused.name === "top_category") {
        const r = await api("list_top_categories", { actor_discord_id });
        values = (r.categories || []).map(x => x.name);
      } else if (interaction.commandName === "category" && ["category", "name"].includes(focused.name)) {
        const r = await api("list_categories", { actor_discord_id });
        values = (r.categories || []).map(x => x.name);
      } else if (interaction.commandName === "topcategory" && ["category"].includes(focused.name)) {
        const r = await api("list_top_categories", { actor_discord_id });
        values = (r.categories || []).map(x => x.name);
      }
      const needle = String(focused.value || "").toLocaleLowerCase("de");
      const choices = [...new Set(values)]
        .filter(x => x.toLocaleLowerCase("de").includes(needle))
        .slice(0, 25)
        .map(x => ({ name: x, value: x }));
      return interaction.respond(choices);
    }
    if (interaction.isButton()) {
      const [verb, productId, ownerId] = interaction.customId.split(":");
      if (ownerId !== interaction.user.id) return interaction.reply({ content: "Diese Vorschau gehört einem anderen Admin.", ephemeral: true });
      if (verb === "cancel") return interaction.update({ content: "Vorschau geschlossen. Der Entwurf bleibt unveröffentlicht gespeichert.", embeds: [], components: [] });
      if (verb === "confirm") {
        await interaction.deferUpdate();
        const result = await api("publish", { id: productId, actor_discord_id: interaction.user.id });
        return interaction.editReply({ content: `✅ **${result.product.name}** wurde veröffentlicht.`, embeds: [], components: [] });
      }
      return;
    }

    const command = interaction.commandName;
    const sub = interaction.options.getSubcommand();
    const actor_discord_id = interaction.user.id;

    if (command === "product") {
      if (sub === "add") {
        const image = imagePayload(interaction.options.getAttachment("image", true));
        await interaction.deferReply({ ephemeral: true });
        const created = await api("create", { actor_discord_id, product: {
          name: interaction.options.getString("name", true).trim(),
          category: interaction.options.getString("category", true).trim(),
          price: interaction.options.getNumber("price", true),
          description: interaction.options.getString("description", true).trim()
        }, image });
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`confirm:${created.product.id}:${actor_discord_id}`).setLabel("Veröffentlichen").setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId(`cancel:${created.product.id}:${actor_discord_id}`).setLabel("Abbrechen").setStyle(ButtonStyle.Secondary));
        return interaction.editReply({ content: "Bitte prüfe die Vorschau. Erst nach deiner Bestätigung wird das Produkt sichtbar.", embeds: [productPreview(created.product)], components: [row] });
      }
      if (sub === "edit") {
        const image = imagePayload(interaction.options.getAttachment("image", true));
        await interaction.deferReply({ ephemeral: true });
        const result = await api("update_image", { id: interaction.options.getString("id", true).trim(), actor_discord_id, image });
        return interaction.editReply({ content: `✅ Bild für **${result.product.name}** aktualisiert.` });
      }
      if (sub === "list") {
        await interaction.deferReply({ ephemeral: true });
        const result = await api("list", { actor_discord_id });
        const lines = (result.products || []).slice(0, 20).map(p => `• **${p.name}** — ${p.status} — ID ${p.id}`).join("\n");
        return interaction.editReply({ content: lines || "Noch keine Produkte vorhanden." });
      }
      const id = interaction.options.getString("id", true).trim();
      await interaction.deferReply({ ephemeral: true });
      const result = await api(sub, { id, actor_discord_id });
      return interaction.editReply({ content: sub === "delete" ? "🗑️ Produkt gelöscht." : sub === "publish" ? `✅ **${result.product.name}** veröffentlicht.` : `⏸️ **${result.product.name}** aus dem Shop genommen.` });
    }

    if (command === "category") {
      if (sub === "list") {
        await interaction.deferReply({ ephemeral: true });
        const r = await api("list_categories", { actor_discord_id });
        return interaction.editReply({ content: (r.categories || []).map(c => `• **${c.name}** — ${c.top_category_id || "ohne Hauptkategorie"}`).join("\n") || "Noch keine Unterkategorien." });
      }
      if (sub === "delete") {
        await interaction.deferReply({ ephemeral: true });
        const r = await api("delete_category", { name: interaction.options.getString("name", true).trim(), actor_discord_id });
        return interaction.editReply({ content: `🗑️ Unterkategorie **${r.name}** gelöscht.` });
      }
      const current = sub === "edit" ? interaction.options.getString("category", true).trim() : null;
      const image = imagePayload(interaction.options.getAttachment("image"));
      const payload = categoryPayload(interaction, current);
      if (sub === "create" && !payload.top_category) throw new Error("Bitte eine Hauptkategorie angeben.");
      await interaction.deferReply({ ephemeral: true });
      const r = await api(sub === "create" ? "create_category" : "update_category", { actor_discord_id, category: payload, image });
      return interaction.editReply({ content: `✅ Unterkategorie **${r.category.name}** gespeichert.${r.category.image_url ? " Bild ist in NEXORA Storage gespeichert." : ""}` });
    }

    if (command === "topcategory") {
      if (sub === "set_image") {
        const category = interaction.options.getString("category", true).trim();
        const image = imagePayload(interaction.options.getAttachment("image", true));
        await interaction.deferReply({ ephemeral: true });
        const r = await api("update_top_category_image", { actor_discord_id, name: category, image });
        return interaction.editReply({ content: `✅ Bild für **${r.category.name}** aktualisiert und in NEXORA Storage gespeichert.` });
      }
      if (sub === "list") {
        await interaction.deferReply({ ephemeral: true });
        const r = await api("list_top_categories", { actor_discord_id });
        return interaction.editReply({ content: (r.categories || []).map(c => `• **${c.name}** (Sortierung ${c.sort_order})`).join("\n") || "Noch keine Hauptkategorien." });
      }
      if (sub === "delete") {
        await interaction.deferReply({ ephemeral: true });
        const r = await api("delete_top_category", { name: interaction.options.getString("category", true).trim(), actor_discord_id });
        return interaction.editReply({ content: `🗑️ Hauptkategorie **${r.name}** gelöscht.` });
      }
      const current = sub === "edit" ? interaction.options.getString("category", true).trim() : null;
      const image = imagePayload(interaction.options.getAttachment("image"));
      const payload = {
        name: interaction.options.getString("name")?.trim() || current,
        current_name: current,
        description: interaction.options.getString("description") || "",
        sort_order: interaction.options.getInteger("sort_order") ?? 0
      };
      await interaction.deferReply({ ephemeral: true });
      const r = await api(sub === "create" ? "create_top_category" : "update_top_category", { actor_discord_id, category: payload, image });
      return interaction.editReply({ content: `✅ Hauptkategorie **${r.category.name}** gespeichert.${r.category.image_url ? " Bild ist in NEXORA Storage gespeichert." : ""}` });
    }
  } catch (error) {
    const message = `❌ ${error.message || "Unbekannter Fehler"}`;
    if (interaction.deferred || interaction.replied) await interaction.editReply({ content: message, embeds: [], components: [] }).catch(() => {});
    else await interaction.reply({ content: message, ephemeral: true }).catch(() => {});
  }
});
client.login(process.env.DISCORD_BOT_TOKEN);
