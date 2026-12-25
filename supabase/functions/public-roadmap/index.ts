import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={ "Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"content-type", "Access-Control-Allow-Methods":"GET, OPTIONS" };
Deno.serve(async(request)=>{
  if(request.method==="OPTIONS") return new Response("ok",{headers:cors});
  if(request.method!=="GET") return new Response(JSON.stringify({error:"Method not allowed"}),{status:405,headers:{...cors,"content-type":"application/json"}});
  try{
    const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("NEXORA_SUPABASE_SERVICE_ROLE_KEY");
    if(!url||!key) throw new Error("Roadmap backend not configured");
    const db=createClient(url,key,{auth:{persistSession:false}});
    const {data,error}=await db.from("roadmap_items").select("id,title,description,icon,status,sort_order").eq("is_visible",true).order("sort_order",{ascending:true});
    if(error) throw error;
    return new Response(JSON.stringify({items:data||[]}),{status:200,headers:{...cors,"content-type":"application/json","cache-control":"public, max-age=30"}});
  }catch(error){
    console.error("public-roadmap:",error);
    return new Response(JSON.stringify({error:"Roadmap temporarily unavailable"}),{status:500,headers:{...cors,"content-type":"application/json"}});
  }
});
