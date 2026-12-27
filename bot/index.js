import {
  ActionRowBuilder, AttachmentBuilder, ButtonBuilder, ButtonStyle, Client,
  EmbedBuilder, GatewayIntentBits, REST, Routes, SlashCommandBuilder
} from "discord.js";

const required = ["DISCORD_BOT_TOKEN", "DISCORD_CLIENT_ID", "DISCORD_GUILD_ID", "NEXORA_ADMIN_DISCORD_IDS", "NEXORA_API_URL", "NEXORA_BOT_API_SECRET"];
for (const key of required) if (!process.env[key]) throw new Error(`Missing environment variable: ${key}`);

const admins = new Set(process.env.NEXORA_ADMIN_DISCORD_IDS.split(",").map(x => x.trim()).filter(Boolean));
const apiUrl = process.env.NEXORA_API_URL.replace(/\/$/, "");
const guildId = process.env.DISCORD_GUILD_ID;
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const productCommand = new SlashCommandBuilder()
  .setName("product").setDescription("NEXORA Shop-Verwaltung")
  .addSubcommand(s => s.setName("add").setDescription("Produkt als Entwurf anlegen")
    .addStringOption(o => o.setName("name").setDescription("Produktname").setRequired(true).setMaxLength(90))
    .addStringOption(o => o.setName("category").setDescription("Kategorie").setRequired(true).setMaxLength(50))
    .addNumberOption(o => o.setName("price").setDescription("Preis in EUR").setRequired(true).setMinValue(0).setMaxValue(100000))
    .addStringOption(o => o.setName("description").setDescription("Produktbeschreibung").setRequired(true).setMaxLength(900))
    .addAttachmentOption(o => o.setName("image").setDescription("Produktbild direkt hochladen (PNG, JPG oder WEBP)").setRequired(true)))
  .addSubcommand(s => s.setName("edit").setDescription("Produktbild direkt aktualisieren")
    .addStringOption(o => o.setName("id").setDescription("Produkt-ID").setRequired(true))
    .addAttachmentOption(o => o.setName("image").setDescription("Neues Produktbild direkt hochladen (PNG, JPG oder WEBP)").setRequired(true)))
  .addSubcommand(s => s.setName("list").setDescription("Produkte und Status anzeigen"))
  .addSubcommand(s => s.setName("publish").setDescription("Einen Entwurf veröffentlichen")
    .addStringOption(o => o.setName("id").setDescription("Produkt-ID").setRequired(true)))
  .addSubcommand(s => s.setName("unpublish").setDescription("Produkt aus dem Shop nehmen")
    .addStringOption(o => o.setName("id").setDescription("Produkt-ID").setRequired(true)))
  .addSubcommand(s => s.setName("delete").setDescription("Produkt endgültig löschen")
    .addStringOption(o => o.setName("id").setDescription("Produkt-ID").setRequired(true)));

async function api(action, payload = {}) {
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: { "content-type": "application/json", "x-nexora-bot-secret": process.env.NEXORA_BOT_API_SECRET },
    body: JSON.stringify({ action, ...payload })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Backend error (${response.status})`);
  return result;
}

function isSafeImage(attachment) {
  return attachment && attachment.contentType && /^image\/(png|jpeg|webp)$/.test(attachment.contentType)
    && attachment.size <= 8 * 1024 * 1024 && attachment.url.startsWith("https://");
}
function preview(product) {
  return new EmbedBuilder().setColor(0x916bff).setTitle(product.name)
    .setDescription(product.description).addFields(
      { name: "Kategorie", value: product.category, inline: true },
      { name: "Preis", value: `${Number(product.price).toFixed(2).replace(".", ",")} €`, inline: true },
      { name: "Status", value: "Entwurf – noch nicht im Shop", inline: true },
      { name: "Produkt-ID", value: String(product.id) }
    ).setImage(product.image_url).setFooter({ text: "NEXORA Shop • Vorschau vor Veröffentlichung" });
}

client.once("ready", async () => {
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_BOT_TOKEN);
  await rest.put(Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, guildId), { body: [productCommand.toJSON()] });
  console.log(`NEXORA Shop Bot online as ${client.user.tag}; guild commands registered.`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand() && !interaction.isButton()) return;
  if (!admins.has(interaction.user.id)) {
    const message = "⛔ Du bist nicht für die NEXORA-Shopverwaltung freigeschaltet.";
    if (interaction.deferred || interaction.replied) return interaction.followUp({ content: message, ephemeral: true });
    return interaction.reply({ content: message, ephemeral: true });
  }

  try {
    if (interaction.isButton()) {
      const [verb, productId, ownerId] = interaction.customId.split(":");
      if (ownerId !== interaction.user.id) return interaction.reply({ content: "Diese Vorschau gehört einem anderen Admin.", ephemeral: true });
      if (verb === "cancel") {
        await interaction.update({ content: "Vorschau geschlossen. Der Entwurf bleibt unveröffentlicht gespeichert.", embeds: [], components: [] });
        return;
      }
      if (verb === "confirm") {
        await interaction.deferUpdate();
        const result = await api("publish", { id: productId, actor_discord_id: interaction.user.id });
        await interaction.editReply({ content: `✅ **${result.product.name}** wurde veröffentlicht.`, embeds: [preview({ ...result.product, status: "published" }).setFields(
          { name: "Kategorie", value: result.product.category, inline: true },
          { name: "Preis", value: `${Number(result.product.price).toFixed(2).replace(".", ",")} €`, inline: true },
          { name: "Status", value: "Veröffentlicht", inline: true },
          { name: "Produkt-ID", value: String(result.product.id) }
        )], components: [] });
      }
      return;
    }

    const sub = interaction.options.getSubcommand();
    if (sub === "add") {
      const image = interaction.options.getAttachment("image", true);
      if (!isSafeImage(image)) return interaction.reply({ content: "Bitte nutze PNG, JPG oder WEBP bis maximal 8 MB.", ephemeral: true });
      await interaction.deferReply({ ephemeral: true });
      const created = await api("create", {
        actor_discord_id: interaction.user.id,
        product: {
          name: interaction.options.getString("name", true).trim(),
          category: interaction.options.getString("category", true).trim(),
          price: interaction.options.getNumber("price", true),
          description: interaction.options.getString("description", true).trim(),
          description: interaction.options.getString("description", true).trim()
        },
        image: { url: image.url, content_type: image.contentType, size: image.size, name: image.name }
      });
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`confirm:${created.product.id}:${interaction.user.id}`).setLabel("Veröffentlichen").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId(`cancel:${created.product.id}:${interaction.user.id}`).setLabel("Abbrechen").setStyle(ButtonStyle.Secondary)
      );
      await interaction.editReply({ content: "Bitte prüfe die Vorschau. Erst nach deiner Bestätigung wird das Produkt im Shop sichtbar.", embeds: [preview(created.product)], components: [row] });
    } else if (sub === "edit") {
      const image = interaction.options.getAttachment("image", true);
      if (!isSafeImage(image)) return interaction.reply({ content: "Bitte nutze PNG, JPG oder WEBP bis maximal 8 MB.", ephemeral: true });
      const id = interaction.options.getString("id", true).trim();
      await interaction.deferReply({ ephemeral: true });
      const result = await api("update_image", {
        id,
        actor_discord_id: interaction.user.id,
        image: { url: image.url, content_type: image.contentType, size: image.size, name: image.name }
      });
      await interaction.editReply({ content: `✅ Das Bild für **${result.product.name}** wurde aktualisiert und sicher in NEXORA Storage gespeichert.` });
    } else if (sub === "list") {
      await interaction.deferReply({ ephemeral: true });
      const result = await api("list", { actor_discord_id: interaction.user.id });
      const lines = result.products.slice(0, 20).map(p => `• **${p.name}** — ${p.status} — `+`ID ${p.id}`).join("\n");
      await interaction.editReply({ content: lines || "Noch keine Produkte vorhanden." });
    } else {
      const id = interaction.options.getString("id", true);
      await interaction.deferReply({ ephemeral: true });
      const action = sub === "publish" ? "publish" : sub === "unpublish" ? "unpublish" : "delete";
      const result = await api(action, { id, actor_discord_id: interaction.user.id });
      await interaction.editReply({ content: action === "delete" ? "🗑️ Produkt gelöscht." : action === "publish" ? `✅ **${result.product.name}** veröffentlicht.` : `⏸️ **${result.product.name}** aus dem Shop genommen.` });
    }
  } catch (error) {
    const message = `❌ ${error.message || "Unbekannter Fehler"}`;
    if (interaction.deferred || interaction.replied) await interaction.editReply({ content: message, embeds: [], components: [] }).catch(() => {});
    else await interaction.reply({ content: message, ephemeral: true }).catch(() => {});
  }
});

client.login(process.env.DISCORD_BOT_TOKEN);
