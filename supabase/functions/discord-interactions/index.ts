import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function hexToBytes(hex: string, expectedLength: number) {
  const pattern = new RegExp("^[0-9a-f]{" + (expectedLength * 2) + "}$", "i");
  if (!pattern.test(hex)) throw new Error("Invalid hexadecimal value");
  return new Uint8Array(hex.match(/.{2}/g)!.map((byte) => parseInt(byte, 16)));
}

async function verifyDiscordRequest(request: Request, rawBody: string) {
  const signature = request.headers.get("x-signature-ed25519") || "";
  const timestamp = request.headers.get("x-signature-timestamp") || "";
  const publicKey = Deno.env.get("DISCORD_PUBLIC_KEY") || "";
  if (!publicKey || !/^\d{10,}$/.test(timestamp)) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (age > 300) return false;
  try {
    const key = await crypto.subtle.importKey("raw", hexToBytes(publicKey, 32), { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "Ed25519" }, key, hexToBytes(signature, 64), new TextEncoder().encode(timestamp + rawBody));
  } catch {
    return false;
  }
}

const response = (data: unknown) => json(data);
const ephemeral = 64;
const option = (options: any[] = [], name: string): any => options.find((item) => item.name === name);
const euro = (value: number) => value.toFixed(2).replace(".", ",") + " €";
const CATALOG_CHANNEL_ID = "1585604419590815848";

async function syncPublishedCatalog(db: any) {
  const botToken = Deno.env.get("DISCORD_BOT_TOKEN") || "";
  if (!botToken) throw new Error("DISCORD_BOT_TOKEN fehlt als Supabase Secret.");

  const { data: products, error } = await db.from("products")
    .select("id,name,category,price")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;

  const lines = (products || []).map((p: any, index: number) => {
    const url = `https://blxke089.github.io/nexora-website/fivem.html?product=${encodeURIComponent(p.id)}`;
    return `**${index + 1}. ${p.name}**\nKategorie: ${p.category} · Preis: ${euro(Number(p.price))}\nID: \`${p.id}\`\n[Produkt öffnen](${url})`;
  });
  let description = lines.join("\n\n");
  if (!description) description = "Aktuell sind keine veröffentlichten Produkte vorhanden.";
  if (description.length > 3900) {
    description = description.slice(0, 3850) + "\n\n… Die Liste ist zu lang für eine einzelne Discord-Nachricht. Bitte verwende den Website-Shop für alle Produkte.";
  }

  const payload = {
    embeds: [{
      color: 0x916bff,
      title: "📦 NEXORA – VERÖFFENTLICHTE PRODUKTE",
      description,
      footer: { text: `${products?.length || 0} veröffentlichte Produkte · Automatisch synchronisiert` },
      timestamp: new Date().toISOString()
    }]
  };

  const { data: state, error: stateError } = await db.from("shop_catalog_state")
    .select("discord_message_id").eq("id", "main").maybeSingle();
  if (stateError) throw stateError;

  if (state?.discord_message_id) {
    const edit = await fetch(`https://discord.com/api/v10/channels/${CATALOG_CHANNEL_ID}/messages/${state.discord_message_id}`, {
      method: "PATCH",
      headers: { Authorization: `Bot ${botToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (edit.ok) {
      await db.from("shop_catalog_state").upsert({ id: "main", discord_message_id: state.discord_message_id, updated_at: new Date().toISOString() });
      return;
    }
    if (edit.status !== 404) throw new Error(`Katalog konnte nicht aktualisiert werden: Discord HTTP ${edit.status} ${(await edit.text()).slice(0, 300)}`);
  }

  const created = await fetch(`https://discord.com/api/v10/channels/${CATALOG_CHANNEL_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bot ${botToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!created.ok) throw new Error(`Katalog konnte nicht erstellt werden: Discord HTTP ${created.status} ${(await created.text()).slice(0, 300)}`);
  const message = await created.json();
  const { error: saveError } = await db.from("shop_catalog_state").upsert({
    id: "main", discord_message_id: message.id, updated_at: new Date().toISOString()
  });
  if (saveError) throw saveError;
}


Deno.serve(async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const rawBody = await request.text();
  if (!await verifyDiscordRequest(request, rawBody)) return json({ error: "Invalid request signature" }, 401);

  let interaction: any;
  try { interaction = JSON.parse(rawBody); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (interaction.type === 1) return response({ type: 1 });

  const adminIds = new Set((Deno.env.get("NEXORA_ADMIN_DISCORD_IDS") || "").split(",").map((id) => id.trim()).filter(Boolean));
  const actor = String(interaction.member?.user?.id || interaction.user?.id || "");
  if (!actor || !adminIds.has(actor)) {
    return response({ type: 4, data: { content: "⛔ Du bist nicht für die NEXORA-Shopverwaltung freigeschaltet.", flags: ephemeral } });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("NEXORA_SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return response({ type: 4, data: { content: "Backend ist nicht konfiguriert.", flags: ephemeral } });
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  try {
    if (interaction.type === 4 && interaction.data?.name === "topcategory") {
      const focused = (interaction.data.options || []).flatMap((item: any) => item.options || []).find((item: any) => item.focused);
      const query = String(focused?.value || "").trim().toLowerCase();
      const { data, error } = await db.from("shop_top_categories").select("id,name").order("sort_order", { ascending: true }).limit(500);
      if (error) return response({ type: 8, data: { choices: [] } });
      const matches = (data || []).filter((item: any) => !query || String(item.name).toLowerCase().includes(query)).slice(0, 25);
      return response({ type: 8, data: { choices: matches.map((item: any) => ({ name: item.name.slice(0, 100), value: item.id })) } });
    }

    if (interaction.type === 4 && interaction.data?.name === "category") {
      const subcommand = (interaction.data.options || []).find((item: any) => ["delete", "edit"].includes(item.name));
      const focused = (subcommand?.options || []).find((item: any) => item.focused);
      const query = String(focused?.value || "").trim().toLowerCase();
      if (focused?.name === "top_category") {
        const { data, error } = await db.from("shop_top_categories").select("id,name").order("sort_order", { ascending: true }).limit(500);
        if (error) return response({ type: 8, data: { choices: [] } });
        const matches = (data || []).filter((item: any) => !query || item.name.toLowerCase().includes(query)).slice(0, 25);
        return response({ type: 8, data: { choices: matches.map((item: any) => ({ name: item.name.slice(0, 100), value: item.id })) } });
      }
      const { data, error } = await db.from("shop_categories").select("name").order("name", { ascending: true }).limit(500);
      if (error) {
        console.error("Category autocomplete failed:", error);
        return response({ type: 8, data: { choices: [] } });
      }
      const matches = (data || []).map((item: any) => String(item.name || "").trim()).filter(Boolean)
        .filter((name: string) => !query || name.toLowerCase().includes(query)).slice(0, 25);
      return response({ type: 8, data: { choices: matches.map((name: string) => ({ name: name.slice(0, 100), value: name })) } });
    }

    if (interaction.type === 4 && interaction.data?.name === "category") {
      const subcommand = (interaction.data.options || []).find((item: any) => item.type === 1);
      const focused = (subcommand?.options || []).find((item: any) => item.focused);
      if (focused?.name === "top_category") {
        const query = String(focused.value || "").trim().toLowerCase();
        const { data, error } = await db.from("shop_top_categories").select("id,name").order("sort_order", { ascending: true }).limit(500);
        if (error) return response({ type: 8, data: { choices: [] } });
        const matches = (data || []).filter((item: any) => !query || item.name.toLowerCase().includes(query)).slice(0, 25);
        return response({ type: 8, data: { choices: matches.map((item: any) => ({ name: item.name.slice(0, 100), value: item.id })) } });
      }
    }

    if (interaction.type === 4 && interaction.data?.name === "product") {
      const subcommand = (interaction.data.options || []).find((item: any) => item.type === 1);
      const focused = (subcommand?.options || []).find((item: any) => item.focused === true);
      if (subcommand?.name === "edit" && focused?.name === "id") {
        const query = String(focused.value || "").trim().toLowerCase();
        const { data, error } = await db.from("products").select("id,name,category").order("created_at", { ascending: false }).limit(500);
        if (error) return response({ type: 8, data: { choices: [] } });
        const matches = (data || []).filter((p: any) => !query || String(p.name).toLowerCase().includes(query) || String(p.id).toLowerCase().includes(query)).slice(0, 25);
        return response({ type: 8, data: { choices: matches.map((p: any) => ({ name: `${String(p.name).slice(0, 70)} · ${String(p.id).slice(0, 8)}`, value: p.id })) } });
      }
      if (subcommand?.name === "edit" && focused?.name === "category") {
        const query = String(focused.value || "").trim().toLowerCase();
        const { data, error } = await db.from("shop_categories").select("name").order("name", { ascending: true }).limit(500);
        if (error) return response({ type: 8, data: { choices: [] } });
        const matches = (data || []).map((item: any) => String(item.name)).filter((name: string) => !query || name.toLowerCase().includes(query)).slice(0, 25);
        return response({ type: 8, data: { choices: matches.map((name: string) => ({ name: name.slice(0, 100), value: name })) } });
      }
      if (subcommand?.name === "delete" && focused && ["name", "id", "category"].includes(focused.name)) {
        const query = String(focused.value || "").trim().toLowerCase();
        const { data, error } = await db.from("products")
          .select("id,name,category,status")
          .order("created_at", { ascending: false })
          .limit(500);
        if (error) {
          console.error("Product delete autocomplete failed:", error);
          return response({ type: 8, data: { choices: [] } });
        }
        const field = focused.name;
        const matches = (data || []).filter((p: any) => {
          const value = field === "id" ? String(p.id) :
            field === "category" ? String(p.category) : String(p.name);
          return !query || value.toLowerCase().includes(query);
        }).slice(0, 25);
        return response({
          type: 8,
          data: {
            choices: matches.map((p: any) => ({
              name: field === "id"
                ? String(p.id)
                : field === "category"
                  ? String(p.category).slice(0, 100)
                  : String(p.name).slice(0, 100),
              value: field === "id" ? p.id : field === "category" ? p.category : p.name
            }))
          }
        });
      }
    }

    if (interaction.type === 4 && interaction.data?.name === "product") {
      const addSub = interaction.data.options?.find((item: any) => item.name === "add");
      const categoryOption = addSub?.options?.find((item: any) => item.name === "category");
      const query = String(categoryOption?.value || "").trim().toLowerCase();
      const { data, error } = await db.from("shop_categories").select("name").order("name", { ascending: true }).limit(500);
      if (error) return response({ type: 8, data: { choices: [] } });
      const matches = (data || []).map((item: any) => String(item.name || "").trim()).filter(Boolean)
        .filter((name: string) => !query || name.toLowerCase().includes(query)).slice(0, 25);
      return response({ type: 8, data: { choices: matches.map((name: string) => ({ name, value: name })) } });
    }

    if (interaction.type === 2 && interaction.data?.name === "topcategory") {
      const sub = interaction.data.options?.[0];
      if (sub?.name === "list") {
        const { data, error } = await db.from("shop_top_categories").select("id,name,description").order("sort_order", { ascending: true });
        if (error) throw error;
        const lines = (data || []).map((item: any) => `🗂️ **${item.name}** · ${item.id}`);
        return response({ type: 4, data: { content: lines.join("\\n") || "Noch keine Hauptkategorien vorhanden.", flags: ephemeral } });
      }
      if (sub?.name === "create") {
        const opts = sub.options || [];
        const name = String(option(opts, "name")?.value || "").trim();
        if (name.length < 2 || name.length > 50) throw new Error("Hauptkategorienamen müssen 2 bis 50 Zeichen lang sein.");
        const patch: Record<string, unknown> = { name, description: String(option(opts, "description")?.value || "").trim(), sort_order: Number(option(opts, "sort_order")?.value || 0), created_by_discord_id: actor };
        const image = String(option(opts, "image_url")?.value || "").trim();
        if (image) { let parsed: URL; try { parsed = new URL(image); } catch { throw new Error("Ungültige Bild-URL."); } if (parsed.protocol !== "https:") throw new Error("Bild-URL muss HTTPS verwenden."); patch.image_url = image; }
        const { data, error } = await db.from("shop_top_categories").insert(patch).select("id,name").single();
        if (error?.code === "23505") throw new Error("Diese Hauptkategorie existiert bereits.");
        if (error) throw error;
        return response({ type: 4, data: { content: `✅ Hauptkategorie **${data.name}** erstellt. Jetzt kannst du mit /category create Unterordner zuordnen.`, flags: ephemeral } });
      }
      if (sub?.name === "edit") {
        const opts = sub.options || [];
        const id = String(option(opts, "category")?.value || "");
        const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
        for (const field of ["name", "description", "image_url", "sort_order"]) {
          const value = option(opts, field)?.value;
          if (value === undefined) continue;
          if (field === "sort_order") patch[field] = Number(value);
          else if (field === "image_url") {
            const image = String(value).trim();
            if (image) { let parsed: URL; try { parsed = new URL(image); } catch { throw new Error("Ungültige Bild-URL."); } if (parsed.protocol !== "https:") throw new Error("Bild-URL muss HTTPS verwenden."); }
            patch.image_url = image || null;
          } else patch[field] = String(value).trim();
        }
        if (Object.keys(patch).length === 1) throw new Error("Bitte gib mindestens ein Feld zum Ändern an.");
        const { data, error } = await db.from("shop_top_categories").update(patch).eq("id", id).select("id,name").single();
        if (error?.code === "23505") throw new Error("Eine Hauptkategorie mit diesem Namen existiert bereits.");
        if (error) throw error;
        return response({ type: 4, data: { content: `✅ Hauptkategorie **${data.name}** aktualisiert.`, flags: ephemeral } });
      }
      if (sub?.name === "delete") {
        const id = String(option(sub.options || [], "category")?.value || "");
        const { count, error } = await db.from("shop_categories").select("id", { count: "exact", head: true }).eq("top_category_id", id);
        if (error) throw error;
        if ((count || 0) > 0) throw new Error(`Diese Hauptkategorie enthält noch ${count} Unterordner. Verschiebe oder lösche sie zuerst.`);
        const { data, error: deleteError } = await db.from("shop_top_categories").delete().eq("id", id).select("name").single();
        if (deleteError) throw deleteError;
        return response({ type: 4, data: { content: `🗑️ Hauptkategorie **${data.name}** gelöscht.`, flags: ephemeral } });
      }
    }

    if (interaction.type === 2 && interaction.data?.name === "category") {
      const sub = interaction.data.options?.[0];
      if (sub?.name === "list") {
        const { data, error } = await db.from("shop_categories").select("name,created_at").order("name", { ascending: true });
        if (error) throw error;
        const lines = (data || []).map((item: any) => `📁 **${item.name}**`);
        return response({ type: 4, data: { content: lines.join("\\n") || "Noch keine Kategorien vorhanden.", flags: ephemeral } });
      }
      if (sub?.name === "create") {
        const name = String(option(sub.options || [], "name")?.value || "").trim();
        const topId = String(option(sub.options || [], "top_category")?.value || "");
        if (name.length < 2 || name.length > 50) throw new Error("Kategorienamen müssen 2 bis 50 Zeichen lang sein.");
        if (!topId) throw new Error("Bitte wähle eine Hauptkategorie aus.");
        const { data: parent, error: parentError } = await db.from("shop_top_categories").select("id,name").eq("id", topId).maybeSingle();
        if (parentError) throw parentError;
        if (!parent) throw new Error("Hauptkategorie nicht gefunden.");
        const { data, error } = await db.from("shop_categories").insert({ name, top_category_id: topId, created_by_discord_id: actor }).select("name").single();
        if (error?.code === "23505") throw new Error("Diese Kategorie existiert bereits.");
        if (error) throw error;
        return response({ type: 4, data: { content: `✅ Kategorie **${data.name}** erstellt. Sie liegt jetzt unter **${parent.name}** und kann bei /product add ausgewählt werden.`, flags: ephemeral } });
      }
      if (sub?.name === "edit") {
        const opts = sub.options || [];
        const currentName = String(option(opts, "category")?.value || "").trim();
        if (!currentName) throw new Error("Bitte wähle eine Kategorie aus.");
        const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
        const newNameValue = option(opts, "name")?.value;
        const descriptionValue = option(opts, "description")?.value;
        const imageValue = option(opts, "image_url")?.value;
        const sortValue = option(opts, "sort_order")?.value;
        const topCategoryValue = option(opts, "top_category")?.value;
        if (newNameValue !== undefined) {
          const newName = String(newNameValue).trim();
          if (newName.length < 2 || newName.length > 50) throw new Error("Der neue Kategoriename muss 2 bis 50 Zeichen lang sein.");
          patch.name = newName;
        }
        if (descriptionValue !== undefined) patch.description = String(descriptionValue).trim();
        if (imageValue !== undefined) {
          const imageUrl = String(imageValue).trim();
          if (imageUrl) {
            let parsed: URL;
            try { parsed = new URL(imageUrl); } catch { throw new Error("Bitte gib eine gültige Bild-URL an."); }
            if (parsed.protocol !== "https:") throw new Error("Die Bild-URL muss mit https:// beginnen.");
          }
          patch.image_url = imageUrl || null;
        }
        if (sortValue !== undefined) patch.sort_order = Number(sortValue);
        if (topCategoryValue !== undefined) {
          const { data: parent, error: parentError } = await db.from("shop_top_categories").select("id").eq("id", String(topCategoryValue)).maybeSingle();
          if (parentError) throw parentError;
          if (!parent) throw new Error("Hauptkategorie nicht gefunden.");
          patch.top_category_id = String(topCategoryValue);
        }
        if (Object.keys(patch).length === 1) throw new Error("Bitte gib mindestens ein Feld zum Ändern an.");
        const { data, error } = await db.from("shop_categories").update(patch).eq("name", currentName).select("name,description,image_url,sort_order").single();
        if (error?.code === "23505") throw new Error("Eine Kategorie mit diesem Namen existiert bereits.");
        if (error) throw error;
        if (!data) throw new Error("Kategorie nicht gefunden.");
        if (patch.name && patch.name !== currentName) {
          const { error: productsError } = await db.from("products").update({ category: data.name, updated_at: new Date().toISOString() }).eq("category", currentName);
          if (productsError) throw productsError;
        }
        return response({ type: 4, data: { content: `✅ Kategorie **${currentName}** wurde aktualisiert. Neuer Name: **${data.name}**. Die Website übernimmt Beschreibung, Bild und Sortierung beim nächsten Laden.`, flags: ephemeral } });
      }
      if (sub?.name === "delete") {
        const nameQuery = String(option(sub.options || [], "name")?.value || "").trim().toLowerCase();
        const selectedCategory = String(option(sub.options || [], "category")?.value || "").trim();
        if (!nameQuery && !selectedCategory) throw new Error("Bitte gib mindestens Name oder Kategorie an.");
        let query = db.from("shop_categories").select("name").order("name", { ascending: true }).limit(500);
        if (selectedCategory) query = query.eq("name", selectedCategory);
        const { data: rows, error: categoryError } = await query;
        if (categoryError) throw categoryError;
        const matches = (rows || []).filter((row: any) => !nameQuery || String(row.name).toLowerCase().includes(nameQuery));
        if (matches.length === 0) throw new Error("Keine passende Kategorie gefunden.");
        if (matches.length > 1) throw new Error(`${matches.length} Kategorien gefunden. Bitte wähle eine Kategorie im Feld „Kategorie“ oder verfeinere den Namen.`);
        const name = String(matches[0].name);
        const { count, error: countError } = await db.from("products").select("id", { count: "exact", head: true }).eq("category", name);
        if (countError) throw countError;
        if ((count || 0) > 0) throw new Error(`Diese Kategorie enthält noch ${count} Produkt(e). Sie kann erst gelöscht werden, wenn sie leer ist.`);
        return response({ type: 4, data: {
          flags: ephemeral,
          content: `⚠️ **Kategorie wirklich löschen?**\\n\\nDu hast **${name}** ausgewählt. Dieser Ordner wird von der Website entfernt. Bitte bestätige bewusst.`,
          components: [{ type: 1, components: [
            { type: 2, style: 4, label: "Kategorie endgültig löschen", custom_id: `catdelconfirm:${encodeURIComponent(name)}:${actor}` },
            { type: 2, style: 2, label: "Abbrechen", custom_id: `catdelcancel:${encodeURIComponent(name)}:${actor}` }
          ] }]
        }});
      }
    }

    if (interaction.type === 2 && interaction.data?.name === "product") {
      const sub = interaction.data.options?.[0];
      if (sub?.name === "edit") {
        const opts = sub.options || [];
        const id = String(option(opts, "id")?.value || "");
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error("Ungültige Produkt-ID.");
        const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
        const textFields = ["name", "description", "long_description", "version", "download_url", "payment_url", "image_url", "gallery_urls", "features", "requirements", "category"];
        for (const field of textFields) {
          const value = option(opts, field)?.value;
          if (value === undefined) continue;
          const text = String(value).trim();
          if (field === "name" && (text.length < 2 || text.length > 90)) throw new Error("Der Produktname muss 2 bis 90 Zeichen lang sein.");
          if (field === "category") {
            const { data: cat, error } = await db.from("shop_categories").select("name").eq("name", text).maybeSingle();
            if (error) throw error;
            if (!cat) throw new Error("Die ausgewählte Kategorie existiert nicht.");
            patch.category = text;
          } else if (field === "image_url" || field === "download_url" || field === "payment_url") {
            if (text) {
              let parsed: URL;
              try { parsed = new URL(text); } catch { throw new Error(`Ungültige URL bei ${field}.`); }
              if (parsed.protocol !== "https:") throw new Error("Alle Links müssen HTTPS verwenden.");
            }
            if (field === "image_url") patch.image_url = text || null;
            else patch[field] = text || null;
          } else if (field === "gallery_urls") {
            const urls = text.split(/\n|,/).map((v: string) => v.trim()).filter(Boolean);
            if (urls.length > 12) throw new Error("Maximal 12 Galerie-Bilder möglich.");
            for (const value of urls) {
              let parsed: URL;
              try { parsed = new URL(value); } catch { throw new Error("Eine Galerie-Bild-URL ist ungültig."); }
              if (parsed.protocol !== "https:") throw new Error("Galerie-Bilder müssen HTTPS verwenden.");
            }
            patch.gallery = urls;
          } else if (field === "features" || field === "requirements") {
            patch[field] = text ? text.split(",").map((v: string) => v.trim()).filter(Boolean).slice(0, 20) : [];
          } else {
            patch[field] = text;
          }
        }
        const price = option(opts, "price")?.value;
        if (price !== undefined) {
          const value = Number(price);
          if (!Number.isFinite(value) || value < 0 || value > 100000) throw new Error("Ungültiger Preis.");
          patch.price = value;
        }
        delete patch.gallery_urls;
        if (Object.keys(patch).length === 1) throw new Error("Bitte gib mindestens ein Feld zum Ändern an.");
        const { data, error } = await db.from("products").update(patch).eq("id", id).select("id,name,category,status").single();
        if (error) throw error;
        if (!data) throw new Error("Produkt nicht gefunden.");
        if (data.status === "published") await syncPublishedCatalog(db);
        return response({ type: 4, data: { content: `✅ Produkt **${data.name}** wurde aktualisiert. Kategorie: **${data.category}**. Änderungen sind im Shop sichtbar, sobald die Seite neu geladen wird.`, flags: ephemeral } });
      }
      if (sub?.name === "add") {
        const opts = sub.options || [];
        const name = String(option(opts, "name")?.value || "").trim();
        const category = String(option(opts, "category")?.value || "").trim();
        const description = String(option(opts, "description")?.value || "").trim();
        const price = Number(option(opts, "price")?.value);
        const image = interaction.data.resolved?.attachments?.[option(opts, "image")?.value];
        let imageUrl: URL;
        try { imageUrl = new URL(image?.url || ""); } catch { throw new Error("Bitte ein gültiges Produktbild anhängen."); }
        if (name.length < 2 || name.length > 90 || category.length < 1 || category.length > 50 || description.length < 1 || description.length > 900 || !Number.isFinite(price) || price < 0 || price > 100000 || !["image/png", "image/jpeg", "image/webp"].includes(image.content_type) || image.size > 8 * 1024 * 1024 || imageUrl.protocol !== "https:" || !["cdn.discordapp.com", "media.discordapp.net"].includes(imageUrl.hostname)) {
          throw new Error("Produktdaten ungültig. Bild: PNG/JPG/WEBP, maximal 8 MB.");
        }
        const { data: categoryRow, error: categoryError } = await db.from("shop_categories").select("name").eq("name", category).maybeSingle();
        if (categoryError) throw categoryError;
        if (!categoryRow) throw new Error("Kategorie nicht gefunden. Erstelle sie zuerst mit /category create oder wähle eine vorhandene Kategorie aus.");
        const { data, error } = await db.from("products").insert({ name, category, description, price, image_url: imageUrl.href, created_by_discord_id: actor, status: "draft" }).select("*").single();
        if (error) throw error;
        return response({ type: 4, data: {
          flags: ephemeral,
          content: "Bitte prüfe die Vorschau. Erst nach deiner Bestätigung wird das Produkt veröffentlicht.",
          embeds: [{ color: 0x916bff, title: data.name, description: data.description, fields: [{ name: "Kategorie", value: data.category, inline: true }, { name: "Preis", value: euro(Number(data.price)), inline: true }, { name: "Status", value: "Entwurf – noch nicht im Shop", inline: true }, { name: "Eingestellt von", value: `<@${actor}>`, inline: true }, { name: "Produkt-ID", value: data.id }], image: { url: data.image_url }, footer: { text: "NEXORA Shop • Vorschau vor Veröffentlichung" } }],
          components: [{ type: 1, components: [{ type: 2, style: 3, label: "Veröffentlichen", custom_id: `confirm:${data.id}:${actor}` }, { type: 2, style: 2, label: "Abbrechen", custom_id: `cancel:${data.id}:${actor}` }] }]
        }});
      }
      if (sub?.name === "list") {
        const { data, error } = await db.from("products").select("id,name,category,price,status").order("created_at", { ascending: false }).limit(20);
        if (error) throw error;
        await syncPublishedCatalog(db);
        const lines = (data || []).map((p) => `• **${p.name}** — ${p.status} — ${euro(Number(p.price))} — ${p.id}`);
        return response({ type: 4, data: { content: lines.join("\n") || "Noch keine Produkte vorhanden.", flags: ephemeral } });
      }
      if (["publish", "unpublish", "delete"].includes(sub?.name)) {
        if (sub.name === "delete") {
          const nameQuery = String(option(sub.options || [], "name")?.value || "").trim().toLowerCase();
          const idQuery = String(option(sub.options || [], "id")?.value || "").trim().toLowerCase();
          const categoryQuery = String(option(sub.options || [], "category")?.value || "").trim().toLowerCase();
          if (!nameQuery && !idQuery && !categoryQuery) throw new Error("Bitte fülle mindestens eines der Felder Name, Product ID oder Kategorie aus.");
          const { data: products, error: searchError } = await db.from("products")
            .select("id,name,category,status")
            .order("created_at", { ascending: false })
            .limit(500);
          if (searchError) throw searchError;
          const matches = (products || []).filter((product: any) =>
            (!nameQuery || String(product.name).toLowerCase().includes(nameQuery)) &&
            (!idQuery || String(product.id).toLowerCase().includes(idQuery)) &&
            (!categoryQuery || String(product.category).toLowerCase() === categoryQuery)
          );
          if (matches.length === 0) throw new Error("Kein Produkt passt zu diesen Angaben.");
          if (matches.length > 1) throw new Error(`${matches.length} Produkte gefunden. Bitte gib einen genaueren Namen oder eine Product ID an.`);
          const match = matches[0];
          const { error } = await db.from("products").delete().eq("id", match.id);
          if (error) throw error;
          await syncPublishedCatalog(db);
          return response({ type: 4, data: { content: `🗑️ **${match.name}** aus **${match.category}** wurde gelöscht.\\nProduct ID: ${match.id}`, flags: ephemeral } });
        }
        const id = String(option(sub.options || [], "id")?.value || "");
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error("Ungültige Produkt-ID.");
        const status = sub.name === "publish" ? "published" : "unpublished";
        const patch = { status, updated_at: new Date().toISOString(), ...(status === "published" ? { published_at: new Date().toISOString() } : {}) };
        const { data, error } = await db.from("products").update(patch).eq("id", id).select("name").single();
        if (error) throw error;
        await syncPublishedCatalog(db);
        return response({ type: 4, data: { content: status === "published" ? `✅ **${data.name}** veröffentlicht.` : `⏸️ **${data.name}** aus dem Shop genommen.`, flags: ephemeral } });
      }
    }

    if (interaction.type === 3) {
      const [action, id, ownerId] = String(interaction.data?.custom_id || "").split(":");
      if (action === "catdelconfirm" || action === "catdelcancel") {
        if (ownerId !== actor) return response({ type: 4, data: { content: "Diese Bestätigung gehört einem anderen Admin.", flags: ephemeral } });
        const categoryName = decodeURIComponent(id || "");
        if (action === "catdelcancel") return response({ type: 7, data: { content: "Löschen abgebrochen. Die Kategorie bleibt bestehen.", embeds: [], components: [] } });
        const { count, error: countError } = await db.from("products").select("id", { count: "exact", head: true }).eq("category", categoryName);
        if (countError) throw countError;
        if ((count || 0) > 0) return response({ type: 7, data: { content: `Löschen abgebrochen: **${categoryName}** enthält inzwischen Produkte.`, embeds: [], components: [] } });
        const { data: deleted, error } = await db.from("shop_categories").delete().eq("name", categoryName).select("name").maybeSingle();
        if (error) throw error;
        if (!deleted) throw new Error("Kategorie wurde nicht gefunden oder bereits gelöscht.");
        return response({ type: 7, data: { content: `🗑️ Kategorie **${deleted.name}** wurde endgültig gelöscht. Die Website aktualisiert den Ordner automatisch.`, embeds: [], components: [] } });
      }
      if (ownerId !== actor) return response({ type: 4, data: { content: "Diese Vorschau gehört einem anderen Admin.", flags: ephemeral } });
      if (action === "cancel") return response({ type: 7, data: { content: "Vorschau geschlossen. Der Entwurf bleibt gespeichert.", embeds: [], components: [] } });
      if (action === "confirm" && /^[0-9a-f-]{36}$/i.test(id)) {
        const { data, error } = await db.from("products").update({ status: "published", published_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", id).eq("status", "draft").select("id,name,category,price,image_url,created_by_discord_id").single();
        if (error) throw error;
        await syncPublishedCatalog(db);
        const productUrl = `https://blxke089.github.io/nexora-website/fivem.html?product=${encodeURIComponent(data.id)}`;
        const botToken = Deno.env.get("DISCORD_BOT_TOKEN") || "";
        const logChannelId = "1420442216135921785";
        let logPosted = false;
        let logProblem = "";
        if (!botToken) {
          logProblem = "DISCORD_BOT_TOKEN fehlt als Supabase Secret.";
        } else {
          const logResponse = await fetch(`https://discord.com/api/v10/channels/${logChannelId}/messages`, {
            method: "POST",
            headers: { "Authorization": `Bot ${botToken}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              allowed_mentions: { parse: [], users: [data.created_by_discord_id] },
              content: `🛍️ **Neues Produkt veröffentlicht**\n**${data.name}** — ${data.category} — ${euro(Number(data.price))}\nEingestellt von: <@${data.created_by_discord_id}>\nProduktseite: ${productUrl}\nProduktbild: ${data.image_url}`,
              embeds: [{
                color: 0x35d9a1,
                title: data.name,
                description: `**Kategorie:** ${data.category}\n**Preis:** ${euro(Number(data.price))}`,
                image: { url: data.image_url },
                fields: [
                  { name: "Produkt-ID", value: data.id },
                  { name: "Produktseite", value: `[Jetzt ansehen](${productUrl})` }
                ],
                footer: { text: "NEXORA Shop • Veröffentlichung" },
                timestamp: new Date().toISOString()
              }]
            })
          });
          logPosted = logResponse.ok;
          if (!logResponse.ok) {
            const errorText = (await logResponse.text()).slice(0, 700);
            logProblem = `Discord API HTTP ${logResponse.status}: ${errorText}`;
            console.error("Shop log failed:", logProblem);
          }
        }
        return response({ type: 7, data: {
          content: `✅ **${data.name}** wurde veröffentlicht.\n**Eingestellt von:** <@${data.created_by_discord_id}>\n**Produkt-ID:** \`${data.id}\`\n**Direkt zum Produkt:** ${productUrl}${logPosted ? "\n📣 Im Shop-Log gepostet." : `\n⚠️ Shop-Log fehlgeschlagen: ${logProblem}` }`,
          embeds: [{ color: 0x35d9a1, title: data.name, description: `Produktlinie: **${data.category}**`, fields: [{ name: "Produkt-ID", value: data.id }, { name: "Eingestellt von", value: `<@${data.created_by_discord_id}>` }, { name: "Produktseite", value: `[Jetzt ansehen](${productUrl})` }], footer: { text: "NEXORA Shop • Erfolgreich veröffentlicht" } }],
          components: []
        } });
      }
    }
    return response({ type: 4, data: { content: "Unbekannter Befehl.", flags: ephemeral } });
  } catch (error) {
    console.error("discord-interactions:", error);
    return response({ type: 4, data: { content: `❌ ${error instanceof Error ? error.message : "Anfrage fehlgeschlagen"}`, flags: ephemeral } });
  }
});
