// "Esqueci minha senha": pedido do link na tela de entrada e criação da senha nova. Backend simulado.
import { BASE, launch } from "./helpers.mjs";
const b = await launch();
const b64=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
const UID="11111111-1111-1111-1111-111111111111";
const mkSession=()=>{ const jwt=`${b64({alg:"HS256",typ:"JWT"})}.${b64({sub:UID,role:"authenticated",exp:4102444800})}.sig`; return {access_token:jwt,refresh_token:"r",token_type:"bearer",expires_in:3600,expires_at:4102444800,user:{id:UID,aud:"authenticated",role:"authenticated",email:"x@x.com",app_metadata:{},user_metadata:{},created_at:"2026-01-01T00:00:00Z"}}; };
let failed=0; const ok=(n,c)=>{console.log((c?"✓ ":"✗ FALHOU: ")+n); if(!c) failed++;};
const st={recover:[],updates:[],rateLimit:false};
async function newCtx({logged}){
  const ctx=await b.newContext({viewport:{width:390,height:844}});
  if(logged) await ctx.addInitScript(s=>localStorage.setItem("sb-shmdjhfleduxefoodrfm-auth-token",JSON.stringify(s)),mkSession());
  await ctx.route("**/*.supabase.co/**", async route=>{
    const req=route.request(), u=req.url(), m=req.method();
    const json=(body,code=200)=>route.fulfill({status:code,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify(body)});
    if(m==="OPTIONS") return route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"}});
    if(u.includes("/auth/v1/recover")){ st.recover.push({url:u,body:JSON.parse(req.postData()||"{}")}); return st.rateLimit?json({message:"email rate limit exceeded"},429):json({}); }
    if(u.includes("/auth/v1/user")&&m==="PUT"){ st.updates.push(JSON.parse(req.postData()||"{}")); return json({id:UID,aud:"authenticated",email:"x@x.com"}); }
    if(u.includes("/rest/v1/profiles")) return json({id:UID,name:"Luis A",role:"aluno",consent_at:"2026-11-01T00:00:00Z",consent_version:"2026-11"});
    if(u.includes("/rpc/sync_gamification")) return json({bonus_xp:0,missions:[],new_worlds:[],worlds_done:[]});
    return json([]);
  });
  const p=await ctx.newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message));
  return {p,errs};
}
const main=p=>p.locator("main").innerText();

// ---- pedir o link
{
  const {p,errs}=await newCtx({logged:false});
  await p.goto(BASE+"/entrar"); await p.waitForSelector("h1:has-text('Entrar')");
  await p.click("button:has-text('Esqueci minha senha')");
  await p.waitForSelector("h1:has-text('Esqueci minha senha')");
  ok("a tela de recuperação pede só o e-mail", await p.locator("input[type=email]").count()===1 && await p.locator("input[type=password]").count()===0);
  await p.fill("input[type=email]","aluno@x.com"); await p.click("button:has-text('Enviar link')");
  await p.waitForSelector("text=Se este e-mail tiver uma conta");
  ok("o pedido vai ao Supabase com o e-mail e o retorno para /redefinir-senha", st.recover.length===1 && st.recover[0].body.email==="aluno@x.com" && decodeURIComponent(st.recover[0].url).includes("/redefinir-senha"));
  ok("a resposta não revela se a conta existe", !(await main(p)).includes("não encontrado"));
  await p.click("button:has-text('Voltar para entrar')");
  ok("volta para a tela de entrar com senha", await p.locator("input[type=password]").count()===1);
  st.rateLimit=true; await p.click("button:has-text('Esqueci minha senha')"); await p.fill("input[type=email]","aluno@x.com"); await p.click("button:has-text('Enviar link')");
  await p.waitForSelector("text=Muitas tentativas"); ok("limite de envios mostra aviso em português", true);
  st.rateLimit=false;
  ok("sem erros de página (pedido)", errs.length===0);
}

// ---- abrir o link sem sessão (vencido)
{
  const {p,errs}=await newCtx({logged:false});
  await p.goto(BASE+"/redefinir-senha"); await p.waitForSelector("text=não é mais válido",{timeout:8000});
  ok("link vencido ou inválido mostra aviso e caminho para pedir outro", await p.locator("a:has-text('Pedir novo link')").count()===1);
  ok("sem erros de página (link inválido)", errs.length===0);
}

// ---- abrir o link com sessão: define a senha nova
{
  const {p,errs}=await newCtx({logged:true});
  await p.goto(BASE+"/redefinir-senha"); await p.waitForSelector("text=Salvar nova senha",{timeout:8000});
  ok("com a sessão do link, mostra o formulário (sem ser mandado para o início)", new URL(p.url()).pathname==="/redefinir-senha");
  await p.fill("label:has-text('Nova senha') input","abc123"); await p.fill("label:has-text('Repita') input","abc124"); await p.click("button:has-text('Salvar nova senha')");
  await p.waitForSelector("text=não são iguais"); ok("senhas diferentes são recusadas", st.updates.length===0);
  await p.fill("label:has-text('Repita') input","abc123"); await p.click("button:has-text('Salvar nova senha')");
  await p.waitForSelector("text=Senha alterada");
  ok("a senha nova é enviada ao Supabase", st.updates.length===1 && st.updates[0].password==="abc123");
  await p.waitForURL(u=>new URL(u).pathname==="/",{timeout:8000}); ok("depois de salvar, leva ao início", true);
  ok("sem erros de página (nova senha)", errs.length===0);
}

await b.close();
console.log(failed?`${failed} FALHA(S)`:"TODOS OS FLUXOS OK");
process.exit(failed?1:0);
