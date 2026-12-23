import { createClient } from "npm:@supabase/supabase-js@2.95.0";
const allowed = new Set(["https://gaveblue.com.br","https://www.gaveblue.com.br"]);
const sb = createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const bucket="pessoas-private";
const max=10*1024*1024;
const text=(v:unknown,n:number)=>typeof v==="string"?v.trim().slice(0,n):"";
const validCpf=(s:string)=>{if(!/^\d{11}$/.test(s)||/^([0-9])\1{10}$/.test(s))return false;for(let k=9;k<=10;k++){let total=0;for(let i=0;i<k;i++)total+=Number(s[i])*(k+1-i);if((total*10%11)%10!==Number(s[k]))return false;}return true;};
const isoDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s&&s>="1900-01-01"&&s<=new Date().toISOString().slice(0,10);
const sha=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("");
const safeFile=async(f:File)=>{if(f.size<1||f.size>max)return null;const b=new Uint8Array(await f.slice(0,12).arrayBuffer());if(b[0]===0x25&&b[1]===0x50&&b[2]===0x44&&b[3]===0x46&&b[4]===0x2d)return {type:"application/pdf",ext:"pdf"};if(b[0]===255&&b[1]===216&&b[2]===255)return {type:"image/jpeg",ext:"jpg"};if(b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71&&b[4]===13&&b[5]===10&&b[6]===26&&b[7]===10)return {type:"image/png",ext:"png"};return null;};
Deno.serve(async(req:Request)=>{
const origin=req.headers.get("origin");const headers:Record<string,string>={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Vary":"Origin","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"content-type, apikey, authorization, x-client-info"};
if(origin&&allowed.has(origin))headers["Access-Control-Allow-Origin"]=origin;
const respond=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
if(origin&&!allowed.has(origin))return respond({error:"Origem não autorizada."},403);
if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
if(req.method!=="POST")return respond({error:"Método inválido."},405);
const length=Number(req.headers.get("content-length")||0);if(length>2*max+128*1024)return respond({error:"Arquivo muito grande."},413);
let uploadedPaths:string[]=[];let rpcStarted=false;
 // If the RPC result was uncertain, keep any file already referenced by a committed document.
 const cleanup=async()=>{if(!uploadedPaths.length)return;try{
  const {data:refs,error}=await sb.from("pessoas_documents").select("object_path").in("object_path",uploadedPaths);
  if(error)return;
  const referenced=new Set((refs||[]).map(r=>r.object_path));
  const unused=uploadedPaths.filter(p=>!referenced.has(p));
  if(unused.length)await sb.storage.from(bucket).remove(unused);
 }catch{/* Leave uncertain objects private rather than remove a possibly committed file. */}};
try{
 const fm=await req.formData();const token=text(fm.get("token"),64);if(!/^[a-f0-9]{64}$/.test(token))return respond({error:"Convite inválido."},403);
 const hash=await sha(token);
 const {data:invite,error:ie}=await sb.from("pessoas_invites").select("id,label,expires_at,used_at,revoked_at,target_employee_id").eq("token_hash",hash).maybeSingle();
 if(ie)return respond({error:"Não foi possível verificar o convite. Tente novamente."},503);
 if(!invite||invite.used_at||invite.revoked_at||new Date(invite.expires_at)<=new Date())return respond({error:"Convite inválido, vencido ou já utilizado. Fale com o RH."},403);
 if(fm.get("action")==="check")return respond({ok:true,updating:!!invite.target_employee_id});
 if(fm.get("action")!=="submit")return respond({error:"Operação inválida."},400);
 let raw:Record<string,unknown>;try{raw=JSON.parse(text(fm.get("data"),12000));}catch{return respond({error:"Dados inválidos."},400);}
 if(raw.term_version!=="cadastro-v5"||raw.privacy_notice_version!=="lgpd-v1")return respond({error:"Este formulário foi atualizado. Abra novamente o link recebido e confira os termos atualizados."},422);
 if(raw.privacy_ack!==true)return respond({error:"Confirme a ciência do Aviso de Privacidade e Proteção de Dados."},422);
 const data:Record<string,string|null>={
 name:text(raw.name,150),cpf:text(raw.cpf,20).replace(/\D/g,""),birth_date:text(raw.birth_date,10),
 document_type:text(raw.document_type,16),document_number:text(raw.document_number,60),issuer:text(raw.issuer,100),issue_date:text(raw.issue_date,10),
 email:text(raw.email,150),phone:text(raw.phone,30),address:text(raw.address,350)||null,city:text(raw.city,120)||null,state:text(raw.state,2)||null,zip:text(raw.zip,20)||null,
 salary_method:text(raw.salary_method,24),bank_code:null,bank_name:null,account_type:null,agency:null,account_number:null,pix_type:null,pix_key:null,marital_status:null,sus_card:null,blood_type:null,emergency_notes:null,health_ack:null,term_version:"cadastro-v5",privacy_notice_version:"lgpd-v1",privacy_ack:"true"
 };
 if(!data.name||data.name.length<2||!validCpf(data.cpf!)||!isoDate(data.birth_date!)||!["CNH","RG","CTPS","CIN","RNE/CRNM"].includes(data.document_type!)||!data.document_number||!data.issuer||!isoDate(data.issue_date!)||data.issue_date!<data.birth_date!||!/^\S+@\S+\.\S+$/.test(data.email!)||data.phone!.replace(/\D/g,"").length<10)return respond({error:"Confira identificação, documento, datas, e-mail e telefone."},422);
 if(!["salary_account","portability"].includes(data.salary_method!))return respond({error:"Escolha uma modalidade de recebimento."},422);
 if(data.salary_method==="portability"){
  data.bank_code=text(raw.bank_code,3);data.bank_name=text(raw.bank_name,120);data.account_type=text(raw.account_type,20);data.agency=text(raw.agency,30);data.account_number=text(raw.account_number,40);
  if(!/^\d{3}$/.test(data.bank_code)||!data.bank_name||!["corrente","poupanca"].includes(data.account_type)||!data.agency||!data.account_number||raw.own_account!==true)return respond({error:"Confira os dados de portabilidade e confirme sua titularidade."},422);
 }
 const pixType=text(raw.pix_type,10),pixRaw=text(raw.pix_key,254);
 if(pixType||pixRaw){
   if(!["cpf","phone","email","random"].includes(pixType)||!pixRaw||raw.pix_own!==true)return respond({error:"Informe o tipo, a chave Pix e confirme a titularidade."},422);
   let pix=pixRaw;
   if(pixType==="cpf"){pix=pix.replace(/\D/g,"");if(pix!==data.cpf)return respond({error:"A chave Pix CPF deve corresponder ao seu CPF."},422);}
   if(pixType==="phone"){pix=pix.replace(/\D/g,"");if(pix.length===10||pix.length===11)pix="55"+pix;if(!/^55\d{10,11}$/.test(pix))return respond({error:"Confira o telefone da chave Pix, com DDD."},422);pix="+"+pix;}
   if(pixType==="email"&&!/^\S+@\S+\.\S+$/.test(pix))return respond({error:"Confira o e-mail da chave Pix."},422);
   if(pixType==="random"&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(pix))return respond({error:"Confira a chave aleatória."},422);
   data.pix_type=pixType;data.pix_key=pix;
 }
 const civil=text(raw.marital_status,30);if(civil&&!["Solteiro(a)","Casado(a)","União estável","Divorciado(a)","Separado(a)","Viúvo(a)"].includes(civil))return respond({error:"Confira o estado civil."},422);data.marital_status=civil||null;
 const sus=text(raw.sus_card,25).replace(/\D/g,""),blood=text(raw.blood_type,3),notes=text(raw.emergency_notes,500);
 if(sus||blood||notes){if(raw.health_ack!==true)return respond({error:"Confirme a ciência sobre a finalidade dos dados de saúde."},422);if(sus&&!/^\d{15}$/.test(sus))return respond({error:"O Cartão SUS deve ter 15 dígitos."},422);if(blood&&!["A+","A-","B+","B-","AB+","AB-","O+","O-"].includes(blood))return respond({error:"Confira o tipo sanguíneo."},422);data.sus_card=sus||null;data.blood_type=blood||null;data.emergency_notes=notes||null;data.health_ack="true";}
 if(raw.salary_term_read!==true)return respond({error:"Confirme a leitura do termo de ciência da conta-salário."},422);
 if(raw.reviewed!==true)return respond({error:"Confirme a leitura e a conferência dos dados."},422);
 // Both attachments are validated before any upload.
 const proof=fm.get("residence"),file=fm.get("document");
 if(!(proof instanceof File)||!proof.size)return respond({error:"Anexe o comprovante de residência. Se esta tela não tiver o campo, abra novamente o link recebido."},422);
 const proofType=await safeFile(proof);
 if(!proofType)return respond({error:"Comprovante de residência inválido. Envie um PDF, JPG ou PNG de até 10 MB."},422);
 const fileType=file instanceof File&&file.size>0?await safeFile(file):null;
 if(file instanceof File&&file.size>0&&!fileType)return respond({error:"Documento de identificação inválido. Envie um PDF, JPG ou PNG de até 10 MB."},422);
 const upload=async(f:File,t:{type:string,ext:string})=>{
  const path="admissions/"+crypto.randomUUID()+"."+t.ext;
  // Track before upload to cover a lost response after storage receives the file.
  uploadedPaths.push(path);
  const {error}=await sb.storage.from(bucket).upload(path,f,{contentType:t.type,upsert:false});
  if(error)throw Error("upload");
  return {object_path:path,original_name:text(f.name,200)||("documento."+t.ext),mime_type:t.type,size_bytes:f.size};
 };
 let fileRecord=null,proofRecord;
 try {
  if(file instanceof File&&fileType)fileRecord=await upload(file,fileType);
  proofRecord=await upload(proof,proofType);
 } catch {await cleanup();return respond({error:"Não foi possível enviar os anexos. Confira a conexão e tente novamente."},503);}
 rpcStarted=true;
 const {data:e,error:err}=await sb.rpc("pessoas_submit_admission_v142",{p_hash:hash,p_employee:data,p_file:fileRecord,p_residence:proofRecord});
 if(err){if(/^(?:[0-9]{2}|P0)[0-9A-Z]{3}$/.test(String(err.code||"")))await cleanup();return respond({error:err.code==="23505"?"Já existe um cadastro com este CPF. Solicite ao RH um link de atualização vinculado à sua ficha.":err.code==="P0001"?"Convite encerrado. Procure o RH.":err.code==="P0002"?"O CPF informado não corresponde ao cadastro vinculado a este convite. Procure o RH.":err.code==="P0004"?"Confirme a ciência do Aviso de Privacidade e tente novamente.":err.code==="P0005"?"Anexe um comprovante de residência válido.":"Não foi possível registrar a atualização. Confira os dados e tente novamente."},["P0004","P0005"].includes(err.code)?422:["23505","P0001","P0002"].includes(err.code)?409:500);}
 uploadedPaths=[];
 return respond({ok:true,protocol:e});
}catch{if(!rpcStarted)await cleanup();return respond({error:"Não foi possível processar o formulário. Tente novamente."},500);}
});
