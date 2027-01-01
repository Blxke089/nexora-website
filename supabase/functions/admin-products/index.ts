import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-nexora-bot-secret", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });
const allowedAdmins = new Set((Deno.env.get("NEXORA_ADMIN_DISCORD_IDS") || "").split(",").map(x => x.trim()).filter(Boolean));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const expected = Deno.env.get("NEXORA_BOT_API_SECRET");
  if (!expected || req.headers.get("x-nexora-bot-secret") !== expected) return json({ error: "Unauthorized" }, 401);

  try {
    const body = await req.json();
    const actor = String(body.actor_discord_id || "");
    if (!actor || !allowedAdmins.has(actor)) return json({ error: "Admin not allowed" }, 403);

    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("NEXORA_SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return json({ error: "Backend is not configured" }, 500);
    const db = createClient(url, serviceKey, { auth: { persistSession: false } });

    const storeDiscordImage = async (input: any, folder = "products") => {
      const source = String(input?.url || "");
      let sourceUrl: URL;
      try { sourceUrl = new URL(source); } catch { throw new Error("Ungültiger Bild-Upload."); }
      const allowedHosts = ["cdn.discordapp.com", "media.discordapp.net"];
      const contentType = String(input?.content_type || "");
      const allowedTypes: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
      if (sourceUrl.protocol !== "https:" || !allowedHosts.includes(sourceUrl.hostname) || !allowedTypes[contentType] ||
          !Number.isFinite(Number(input?.size)) || Number(input.size) < 1 || Number(input.size) > 8 * 1024 * 1024) {
        throw new Error("Bitte lade PNG, JPG oder WEBP bis maximal 8 MB hoch.");
      }
      const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error("Das Bild konnte von Discord nicht geladen werden.");
      const actualType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (actualType !== contentType || bytes.length < 1 || bytes.length > 8 * 1024 * 1024) {
        throw new Error("Der Bildtyp oder die Dateigröße stimmt nicht mit dem Upload überein.");
      }
      const safeFolder = ["products", "categories", "top-categories"].includes(folder) ? folder : "products";
      const path = `${safeFolder}/${crypto.randomUUID()}.${allowedTypes[contentType]}`;
      const { error: uploadError } = await db.storage.from("nexora-product-images").upload(path, bytes, {
        contentType, upsert: false, cacheControl: "31536000"
      });
      if (uploadError) throw uploadError;
      const { data } = db.storage.from("nexora-product-images").getPublicUrl(path);
      if (!data?.publicUrl) throw new Error("Supabase hat keine öffentliche Bild-URL zurückgegeben.");

      // Verify that the uploaded object can actually be read back before saving its URL.
      const { data: storedFile, error: verifyError } = await db.storage.from("nexora-product-images").download(path);
      if (verifyError || !storedFile) {
        console.error("NEXORA image storage verification failed:", verifyError);
        throw new Error("Das Bild wurde hochgeladen, kann aber nicht aus Supabase Storage gelesen werden.");
      }
      if (storedFile.size !== bytes.length) {
        throw new Error("Die gespeicherte Bilddatei ist unvollständig. Bitte erneut hochladen.");
      }

      const publicCheck = await fetch(data.publicUrl, { method: "HEAD", signal: AbortSignal.timeout(10000) });
      if (!publicCheck.ok) {
        console.error("NEXORA public image URL check failed:", publicCheck.status, data.publicUrl);
        throw new Error("Das Bild liegt im Storage, ist aber öffentlich nicht erreichbar. Bitte Bucket-Freigabe prüfen.");
      }
      const publicType = (publicCheck.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
      if (publicType && publicType !== contentType) {
        throw new Error("Supabase liefert das Bild mit einem unerwarteten Dateityp aus.");
      }
      return data.publicUrl;
    };

    if (body.action === "list_categories" || body.action === "list_top_categories") {
      const table = body.action === "list_categories" ? "shop_categories" : "shop_top_categories";
      const { data, error } = await db.from(table).select("*").order("sort_order").order("name");
      if (error) throw error;
      return json({ categories: data || [] });
    }
    if (body.action === "create_top_category" || body.action === "update_top_category") {
      const p = body.category || {}; const name = String(p.name || "").trim();
      if (name.length < 2 || name.length > 50) return json({ error: "Name muss 2 bis 50 Zeichen lang sein." }, 400);
      const patch: Record<string, unknown> = { name, description: String(p.description || "").trim().slice(0, 300), sort_order: Math.max(0, Math.min(10000, Number(p.sort_order) || 0)), updated_at: new Date().toISOString() };
      if (body.image) patch.image_url = await storeDiscordImage(body.image, "top-categories");
      let query;
      if (body.action === "create_top_category") { patch.created_by_discord_id = actor; query = db.from("shop_top_categories").insert(patch); }
      else { const oldName = String(p.current_name || "").trim(); if (!oldName) return json({ error: "Bisherigen Namen angeben." }, 400); query = db.from("shop_top_categories").update(patch).ilike("name", oldName); }
      const { data, error } = await query.select("*").single(); if (error) throw error; return json({ category: data });
    }
    if (body.action === "update_top_category_image") {
      const name = String(body.name || "").trim();
      if (name.length < 2 || name.length > 50) return json({ error: "Bitte eine gültige Hauptkategorie auswählen." }, 400);
      if (!body.image) return json({ error: "Bitte ein Bild anhängen." }, 400);
      const image_url = await storeDiscordImage(body.image, "top-categories");
      const { data, error } = await db.from("shop_top_categories").update({
        image_url, updated_at: new Date().toISOString()
      }).ilike("name", name).select("*").single();
      if (error) throw error;
      return json({ category: data });
    }
    if (body.action === "delete_top_category") {
      const name = String(body.name || "").trim(); const { data: top, error: findError } = await db.from("shop_top_categories").select("id,name").ilike("name", name).single(); if (findError) throw findError;
      const { count, error: countError } = await db.from("shop_categories").select("id", { count: "exact", head: true }).eq("top_category_id", top.id); if (countError) throw countError;
      if ((count || 0) > 0) return json({ error: "Die Hauptkategorie enthält noch Unterkategorien. Bitte diese zuerst verschieben oder löschen." }, 409);
      const { error } = await db.from("shop_top_categories").delete().eq("id", top.id); if (error) throw error; return json({ ok: true, name: top.name });
    }
    if (body.action === "create_category" || body.action === "update_category") {
      const p = body.category || {}; const name = String(p.name || "").trim();
      if (name.length < 2 || name.length > 50) return json({ error: "Name muss 2 bis 50 Zeichen lang sein." }, 400);
      const patch: Record<string, unknown> = { name, description: String(p.description || "").trim().slice(0, 300), sort_order: Math.max(0, Math.min(10000, Number(p.sort_order) || 0)) };
      const topName = String(p.top_category || "").trim();
      if (topName) { const { data: top, error: topError } = await db.from("shop_top_categories").select("id").ilike("name", topName).single(); if (topError) throw new Error("Hauptkategorie nicht gefunden. Bitte /topcategory list prüfen."); patch.top_category_id = top.id; }
      if (body.image) patch.image_url = await storeDiscordImage(body.image, "categories");
      let query;
      if (body.action === "create_category") { patch.created_by_discord_id = actor; query = db.from("shop_categories").insert(patch); }
      else { const oldName = String(p.current_name || "").trim(); if (!oldName) return json({ error: "Bisherigen Kategorienamen angeben." }, 400); query = db.from("shop_categories").update(patch).ilike("name", oldName); }
      const { data, error } = await query.select("*").single(); if (error) throw error; return json({ category: data });
    }
    if (body.action === "delete_category") {
      const name = String(body.name || "").trim(); const { data: category, error: findError } = await db.from("shop_categories").select("id,name").ilike("name", name).single(); if (findError) throw findError;
      const { count, error: countError } = await db.from("products").select("id", { count: "exact", head: true }).ilike("category", category.name); if (countError) throw countError;
      if ((count || 0) > 0) return json({ error: "Diese Kategorie enthält noch Produkte. Verschiebe oder lösche sie zuerst." }, 409);
      const { error } = await db.from("shop_categories").delete().eq("id", category.id); if (error) throw error; return json({ ok: true, name: category.name });
    }

    if (body.action === "create") {
      const p = body.product || {};
      const name = String(p.name || "").trim();
      const category = String(p.category || "").trim();
      const description = String(p.description || "").trim();
      const price = Number(p.price);
      if (name.length < 2 || name.length > 90 || category.length < 1 || category.length > 50 || description.length < 1 || description.length > 900 || !Number.isFinite(price) || price < 0 || price > 100000) {
        return json({ error: "Product fields are invalid" }, 400);
      }
      const imageUrl = await storeDiscordImage(body.image);
      const { data, error } = await db.from("products").insert({
        name, category, description, price, image_url: imageUrl, created_by_discord_id: actor, status: "draft"
      }).select("*").single();
      if (error) throw error;
      return json({ product: data });
    }

    if (body.action === "list") {
      const { data, error } = await db.from("products").select("id,name,category,price,status,created_at").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return json({ products: data || [] });
    }

    const id = String(body.id || "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return json({ error: "Invalid product ID" }, 400);
    if (body.action === "update_image") {
      const imageUrl = await storeDiscordImage(body.image);
      const { data, error } = await db.from("products").update({ image_url: imageUrl, updated_at: new Date().toISOString() })
        .eq("id", id).select("*").single();
      if (error) throw error;
      return json({ product: data });
    }

    if (body.action === "publish" || body.action === "unpublish") {
      const status = body.action === "publish" ? "published" : "unpublished";
      const patch = status === "published" ? { status, published_at: new Date().toISOString(), updated_at: new Date().toISOString() } : { status, updated_at: new Date().toISOString() };
      const { data, error } = await db.from("products").update(patch).eq("id", id).select("*").single();
      if (error) throw error;
      return json({ product: data });
    }
    if (body.action === "delete") {
      const { error } = await db.from("products").delete().eq("id", id);
      if (error) throw error;
      return json({ ok: true });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    console.error("admin-products error", error);
    return json({ error: "Request failed" }, 500);
  }
});
