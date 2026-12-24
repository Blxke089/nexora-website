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

    if (body.action === "create") {
      const p = body.product || {};
      const name = String(p.name || "").trim();
      const category = String(p.category || "").trim();
      const description = String(p.description || "").trim();
      const price = Number(p.price);
      const image = String(p.image_url || "");
      let imageUrl: URL;
      try { imageUrl = new URL(image); } catch { return json({ error: "Invalid image URL" }, 400); }
      if (name.length < 2 || name.length > 90 || category.length < 1 || category.length > 50 || description.length < 1 || description.length > 900 || !Number.isFinite(price) || price < 0 || price > 100000 || imageUrl.protocol !== "https:" || !["cdn.discordapp.com", "media.discordapp.net"].includes(imageUrl.hostname)) {
        return json({ error: "Product fields are invalid" }, 400);
      }
      const { data, error } = await db.from("products").insert({
        name, category, description, price, image_url: imageUrl.href, created_by_discord_id: actor, status: "draft"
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
