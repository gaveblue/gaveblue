import { createClient } from "npm:@supabase/supabase-js@2.95.0";
const sb=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const allowed=new Set(["https://gaveblue.com.br","https://www.gaveblue.com.br"]);
const sha=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("");
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");const h:Record<string,string>={"content-type":"application/json; charset=utf-8","cache-control":"no-store","vary":"Origin","access-control-allow-headers":"content-type, apikey,authorization,x-client-info","access-control-allow-methods":"POST, OPTIONS"};
 if(origin&&allowed.has(origin))h["access-control-allow-origin"]=origin;
 const out=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers:h});
 if(origin&&!allowed.has(origin))return out({error:"Origem não autorizada."},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:h});
 if(req.method!=="POST")return out({error:"Método inválido."},405);
 if(Number(req.headers.get("content-length")||0)>8192)return out({error:"Requisição inválida."},413);
 try{
  const {token,password}=await req.json();
  if(typeof token!=="string"||!(/^[a-f0-9]{64}$/).test(token)||typeof password!=="string"||password.length<12||password.length>72)return out({error:"Link inválido ou senha com menos de 12 caracteres."},422);
  const hash=await sha(token);const now=new Date().toISOString();
  const {data:claim,error:ce}=await sb.from("pessoas_admin_setup").update({claimed_at:now}).eq("token_hash",hash).is("claimed_at",null).is("used_at",null).gt("expires_at",now).select("email").maybeSingle();
  if(ce)return out({error:"Não foi possível ativar. Tente novamente."},503);
  if(!claim)return out({error:"Link expirado, inválido ou já utilizado."},403);
  const {error}=await sb.auth.admin.createUser({email:claim.email,password,email_confirm:true});
  if(error){await sb.from("pessoas_admin_setup").update({claimed_at:null}).eq("token_hash",hash).is("used_at",null);return out({error:"Não foi possível criar o acesso. Se a conta já foi ativada, use o login."},409);}
  await sb.from("pessoas_admin_setup").update({used_at:new Date().toISOString()}).eq("token_hash",hash);
  return out({ok:true,email:claim.email});
 }catch{return out({error:"Não foi possível ativar o acesso."},500);}
});