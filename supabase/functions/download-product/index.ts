import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://blxke089.github.io",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("NEXORA_SUPABASE_SERVICE_ROLE_KEY");
    const botToken = Deno.env.get("DISCORD_BOT_TOKEN");
    const guildId = Deno.env.get("NEXORA_DISCORD_GUILD_ID") || "1420022920767475785";
    if (!supabaseUrl || !anonKey || !serviceKey || !botToken) {
      return json({ error: "Download-Prüfung ist noch nicht vollständig konfiguriert." }, 500);
    }

    const authorization = req.headers.get("Authorization") || "";
    const token = authorization.replace(/^Bearer\s+/i, "").trim();
    if (!token) return json({ code: "login_required", error: "Bitte melde dich zuerst bei NEXORA an." }, 401);

    const authClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } });
    const { data: userData, error: userError } = await authClient.auth.getUser(token);
    const user = userData?.user;
    if (userError || !user) return json({ code: "login_required", error: "Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an." }, 401);

    const body = await req.json().catch(() => ({}));
    const productId = String(body.product_id || "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
      return json({ error: "Ungültiges Produkt." }, 400);
    }

    const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
    const { data: product, error: productError } = await db.from("products")
      .select("id,name,category,status,price")
      .eq("id", productId).maybeSingle();
    if (productError) throw productError;
    if (!product || product.status !== "published") return json({ error: "Dieses Produkt ist nicht verfügbar." }, 404);
    if (Number(product.price) > 0) return json({ error: "Dieses Produkt ist nicht als kostenloser Testdownload freigegeben." }, 403);

    const discordIdentity = (user.identities || []).find((identity: any) => identity.provider === "discord");
    const discordData = (discordIdentity as any)?.identity_data || {};
    const discordId = String(discordData.provider_id || discordData.sub || "");
    if (!/^\d{17,20}$/.test(discordId)) {
      return json({ code: "discord_not_linked", error: "Verbinde zuerst deinen Discord-Account in deinem NEXORA-Profil." }, 403);
    }

    const membership = await fetch(`https://discord.com/api/v10/guilds/${guildId}/members/${discordId}`, {
      headers: { Authorization: `Bot ${botToken}` }
    });
    if (membership.status === 404) {
      return json({ code: "discord_required", error: "Du bist noch kein Mitglied im NEXORA-Discord." }, 403);
    }
    if (!membership.ok) {
      console.error("Discord membership check failed:", membership.status, await membership.text());
      return json({ error: "Die Discord-Mitgliedschaft konnte gerade nicht geprüft werden. Bitte versuche es später erneut." }, 502);
    }

    const testFile = [
      "NEXORA – TESTDOWNLOAD",
      "",
      "Produkt: " + product.name,
      "Kategorie: " + product.category,
      "Produkt-ID: " + product.id,
      "",
      "Der geschützte Download funktioniert.",
      "Diese TXT-Datei ist nur eine Testdatei und wird später durch das echte Produktpaket ersetzt."
    ].join("\n");
    return new Response(testFile, {
      status: 200,
      headers: {
        ...cors,
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": 'attachment; filename="NEXORA-Testdownload.txt"',
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    console.error("download-product:", error);
    return json({ error: "Der Download konnte gerade nicht vorbereitet werden." }, 500);
  }
});
