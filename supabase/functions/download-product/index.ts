import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://blxke089.github.io",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" } });

function safeFilename(name: string, contentType: string) {
  const clean = name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90) || "NEXORA-Download";
  const ext = contentType.includes("zip") ? ".zip" : contentType.includes("pdf") ? ".pdf" : "";
  return /\.[a-z0-9]{2,5}$/i.test(clean) ? clean : clean + ext;
}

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
      .select("id,name,category,status,price,download_url")
      .eq("id", productId).maybeSingle();
    if (productError) throw productError;
    if (!product || product.status !== "published") return json({ error: "Dieses Produkt ist nicht verfügbar." }, 404);
    if (Number(product.price) > 0) {
      return json({ code: "payment_required", error: "Dieses Produkt ist kostenpflichtig. Der Download wird erst nach Einrichtung und Prüfung der Zahlung freigegeben." }, 403);
    }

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

    if (!product.download_url) {
      return json({ code: "download_not_configured", error: "Für dieses Produkt wurde noch keine Download-Datei hinterlegt. Die Voraussetzungen sind erfüllt – der Shop-Admin muss die Datei noch beim Produkt eintragen." }, 409);
    }

    let fileUrl: URL;
    try { fileUrl = new URL(product.download_url); } catch { return json({ error: "Der Produkt-Downloadlink ist ungültig." }, 500); }

    // MEGA share links are opened directly in the user's browser after all access checks.
    // The fragment containing the MEGA decryption key is preserved by URL.toString().
    const isMegaLink = fileUrl.protocol === "https:" &&
      (fileUrl.hostname === "mega.nz" || fileUrl.hostname === "www.mega.nz");
    if (isMegaLink) {
      if (!/^\/(file|folder)\//.test(fileUrl.pathname)) {
        return json({ error: "Bitte verwende einen gültigen MEGA-Datei- oder Ordnerfreigabelink." }, 400);
      }
      return json({ redirect_url: fileUrl.toString(), redirect: true });
    }

    const allowedHosts = new Set(["cdn.discordapp.com", "media.discordapp.net", new URL(supabaseUrl).hostname]);
    if (fileUrl.protocol !== "https:" || !allowedHosts.has(fileUrl.hostname)) {
      return json({ error: "Bitte verwende einen MEGA-Freigabelink oder einen unterstützten NEXORA-Downloadlink." }, 500);
    }

    const fileResponse = await fetch(fileUrl, { redirect: "manual" });
    if (!fileResponse.ok || fileResponse.status >= 300) {
      console.error("Product file fetch failed:", fileResponse.status);
      return json({ error: "Die Produktdatei ist gerade nicht erreichbar. Bitte prüfe den hinterlegten Downloadlink." }, 502);
    }
    const length = Number(fileResponse.headers.get("content-length") || 0);
    if (length > 200 * 1024 * 1024) return json({ error: "Die Produktdatei ist größer als das erlaubte Limit von 200 MB." }, 413);
    const contentType = fileResponse.headers.get("content-type") || "application/octet-stream";
    return new Response(fileResponse.body, {
      status: 200,
      headers: {
        ...cors,
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${safeFilename(product.name, contentType)}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    console.error("download-product:", error);
    return json({ error: "Der Download konnte gerade nicht vorbereitet werden." }, 500);
  }
});
