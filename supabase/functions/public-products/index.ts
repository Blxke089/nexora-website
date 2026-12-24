import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS"
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "GET") return new Response(JSON.stringify({ error: "Method not allowed" }), {
    status: 405, headers: { ...cors, "content-type": "application/json" }
  });

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("NEXORA_SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) throw new Error("Shop backend is not configured");

    const db = createClient(url, serviceKey, { auth: { persistSession: false } });
    const { data, error } = await db
      .from("products")
      .select("id,name,category,description,price,image_url,created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) throw error;

    const { data: categoryRows, error: categoryError } = await db
      .from("shop_categories")
      .select("id,name,created_at")
      .order("name", { ascending: true });
    if (categoryError) throw categoryError;

    const products = data || [];
    const categories = (categoryRows || []).map((category: any) => {
      const items = products.filter((product: any) => product.category === category.name);
      return {
        id: category.id,
        name: category.name,
        product_count: items.length,
        preview_image: items[0]?.image_url || null,
        preview_name: items[0]?.name || null
      };
    });

    return new Response(JSON.stringify({ products, categories }), {
      status: 200,
      headers: { ...cors, "content-type": "application/json", "cache-control": "public, max-age=30" }
    });
  } catch (error) {
    console.error("public-products:", error);
    return new Response(JSON.stringify({ error: "Shop temporarily unavailable" }), {
      status: 500, headers: { ...cors, "content-type": "application/json" }
    });
  }
});