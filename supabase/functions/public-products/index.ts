import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"content-type", "Access-Control-Allow-Methods":"GET, OPTIONS" };
Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers:cors });
  if (request.method !== "GET") return new Response(JSON.stringify({error:"Method not allowed"}), {status:405,headers:{...cors,"content-type":"application/json"}});
  try {
    const url=Deno.env.get("SUPABASE_URL"), key=Deno.env.get("NEXORA_SUPABASE_SERVICE_ROLE_KEY");
    if(!url||!key) throw new Error("Shop backend is not configured");
    const db=createClient(url,key,{auth:{persistSession:false}});
    const [{data:products,error:productError},{data:categoryRows,error:categoryError}]=await Promise.all([
      db.from("products").select("id,name,category,description,long_description,price,image_url,gallery,features,requirements,version,download_url,payment_url,created_at").eq("status","published").order("created_at",{ascending:false}).limit(200),
      db.from("shop_categories").select("id,name,description,image_url,sort_order,created_at").order("sort_order",{ascending:true}).order("name",{ascending:true})
    ]);
    if(productError) throw productError;
    if(categoryError) throw categoryError;
    const items=products||[];
    const categories=(categoryRows||[]).map((category:any)=>{
      const inCategory=items.filter((p:any)=>p.category===category.name);
      return {...category,product_count:inCategory.length,preview_image:category.image_url||inCategory[0]?.image_url||null,preview_name:inCategory[0]?.name||null};
    });
    return new Response(JSON.stringify({products:items,categories}),{status:200,headers:{...cors,"content-type":"application/json","cache-control":"public, max-age=15"}});
  } catch(error) {
    console.error("public-products:",error);
    return new Response(JSON.stringify({error:"Shop temporarily unavailable"}),{status:500,headers:{...cors,"content-type":"application/json"}});
  }
});
