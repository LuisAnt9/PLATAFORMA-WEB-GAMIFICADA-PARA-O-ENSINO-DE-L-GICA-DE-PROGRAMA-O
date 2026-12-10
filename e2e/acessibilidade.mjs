import fs from "node:fs";
import { createRequire } from "node:module";
import { BASE, OUT, launch } from "./helpers.mjs";
const b = await launch();
const axeSrc = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"),"utf8");
const b64=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
const uid="11111111-1111-1111-1111-111111111111";
const jwt=`${b64({alg:"HS256",typ:"JWT"})}.${b64({sub:uid,role:"authenticated",exp:4102444800})}.sig`;
const session={access_token:jwt,refresh_token:"r",token_type:"bearer",expires_in:3600,expires_at:4102444800,user:{id:uid,aud:"authenticated",role:"authenticated",email:"x@x.com",app_metadata:{},user_metadata:{},created_at:"2026-01-01T00:00:00Z"}};
const TZ="America/Fortaleza";
const dayOffset=n=>new Date(Date.now()+n*864e5).toLocaleDateString("sv-SE",{timeZone:TZ});
const ago=(days)=>new Date(Date.now()-days*864e5-(days?3600e3:0)).toISOString(); // independe do horário do dia
const exs=[
 {id:"ch1",module_id:"m1",kind:"choice",lesson:"Uma variável guarda um valor.",title:"Qual é o valor?",difficulty:"facil",statement:"x = 4; x = x + 3.\nQual o valor final?",function_name:null,starter_code:"",tests:[],config:{options:["4","3","7","43"],correct:2,explanation:"x vale 4 e depois 4 + 3 = 7."},hint:"Execute linha a linha.",position:1,published:true},
 {id:"bl1",module_id:"m1",kind:"blank",lesson:"Uma condicional faz o programa escolher um caminho.",title:"Complete a condicional",difficulty:"facil",statement:"Complete.",function_name:null,starter_code:"",tests:[],config:{template:"{{1}} (x > 0) {\n  return 1;\n} {{2}} {\n  return 0;\n}",blanks:[{answers:["if"]},{answers:["else"]}],explanation:"if e else."},hint:"Em inglês.",position:2,published:true},
 {id:"cd1",module_id:"m2",kind:"code",lesson:null,title:"Dobro de um número",difficulty:"medio",statement:"Escreva dobro(n).",function_name:"dobro",starter_code:"function dobro(n) {\n  // seu código aqui\n}\n",tests:[{args:[2],expected:4}],config:{},hint:"Multiplique por 2.",position:1,published:true},
 {id:"int1",module_id:"m1",kind:"interpretation",lesson:null,title:"Qual valor será impresso?",difficulty:"facil",statement:"Leia o código. Qual valor aparece na tela?",function_name:null,starter_code:"",tests:[],config:{code:"let x = 4;\nx = x + 3;\nconsole.log(x);",options:["4",{text:"3",misconception:"acha que x = x + 3 guarda só o 3"},"7"],correct:2,explanation:"4 + 3 = 7."},hint:"Acompanhe x linha por linha.",position:3,published:true},
 {id:"ord1",module_id:"m1",kind:"order",lesson:null,title:"Ordene os passos do café",difficulty:"facil",statement:"Coloque os passos na ordem certa.",function_name:null,starter_code:"",tests:[],config:{items:["Ferver a água","Colocar o pó no filtro","Despejar a água quente","Servir o café"],explanation:"A ordem importa."},hint:"O que vem antes de quê?",position:4,published:true},
 {id:"fix1",module_id:"m2",kind:"fix",lesson:null,title:"Corrija a função dobro",difficulty:"facil",statement:"A função tem um defeito. Corrija.",function_name:"dobro",starter_code:"function dobro(n) {\n  return n + 2;\n}\n",tests:[{args:[3],expected:6},{args:[5],expected:10}],config:{},hint:"Teste com 3.",position:3,published:true},
 {id:"rasc",module_id:"m2",kind:"code",lesson:null,title:"Rascunho de teste",difficulty:"dificil",statement:"r",function_name:"r",starter_code:"function r() {}",tests:[{args:[],expected:1}],config:{},hint:"",position:2,published:false},
];
const members=[{student_id:"s1",joined_at:ago(20)},{student_id:"s2",joined_at:ago(20)},{student_id:"s3",joined_at:ago(1)}];
const names=[{id:"s1",name:"Ana Souza"},{id:"s2",name:"Beto Lima"},{id:"s3",name:"Caio Melo"}];
const pr=(u,e,o)=>({user_id:u,exercise_id:e,attempts:1,solved:false,first_try:false,xp:0,solved_at:null,updated_at:ago(1),...o});
const classProgress=[pr("s1","ch1",{solved:true,first_try:true,xp:15,solved_at:ago(0),updated_at:ago(0)}),pr("s1","bl1",{solved:true,attempts:3,xp:10,solved_at:ago(1),updated_at:ago(1)}),pr("s2","ch1",{attempts:5,updated_at:ago(9)}),pr("s2","cd1",{attempts:4,updated_at:ago(9)})];

async function ctxFor(role,{width,height,dark},loggedOut=false){
  const ctx=await b.newContext({viewport:{width,height},timezoneId:TZ,colorScheme:dark?"dark":"light",hasTouch:width<500,isMobile:width<500,deviceScaleFactor:1});
  if(!loggedOut) await ctx.addInitScript(s=>localStorage.setItem("sb-shmdjhfleduxefoodrfm-auth-token",JSON.stringify(s)),session);
  await ctx.route("**/*.supabase.co/**", async route=>{
    const req=route.request(), u=req.url(), m=req.method(), acc=req.headers()["accept"]||"";
    const json=(body,code=200)=>route.fulfill({status:code,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify(body)});
    if(m==="OPTIONS") return route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"}});
    if(u.includes("/rpc/my_assignments")) return json([{id:1,kind:"atividade",title:"Lista 1",instructions:"Resolva os exercícios.",class_name:"Turma",available_from:ago(2),due_at:new Date(Date.now()+3*864e5).toISOString(),required:true,result_rule:"so_nota",items_total:2,items_done:1,submitted_at:null,score:null,max_score:null,status:"em_andamento"},{id:2,kind:"avaliacao",title:"Prova 1",instructions:"",class_name:"Turma",available_from:ago(1),due_at:new Date(Date.now()+864e5).toISOString(),required:true,result_rule:"so_nota",items_total:3,items_done:0,submitted_at:null,score:null,max_score:null,status:"nao_iniciada"}]);
    if(u.includes("/rpc/get_assessment")) return json({id:2,title:"Prova 1",instructions:"",due_at:new Date(Date.now()+864e5).toISOString(),result_rule:"so_nota",questions:[{id:1,kind:"choice",title:"Questão 1",statement:"Qual é o valor?",payload:{options:["3","7"]},points:1},{id:2,kind:"blank",title:"Questão 2",statement:"Complete.",payload:{template:"{{1}} (x) {}",blanks:1},points:2},{id:3,kind:"order",title:"Questão 3",statement:"Ordene.",payload:{items:["B","A","C"]},points:2}]});
    if(u.includes("/rpc/assessment_result")) return json(null);
    if(u.includes("/rpc/teacher_assignment_summaries")) return json([{id:1,kind:"atividade",title:"Lista 1",class_id:"c1",class_name:"Lógica de Programação — ADS 2026.2",available_from:ago(2),due_at:new Date(Date.now()+3*864e5).toISOString(),required:true,archived:false,students:3,started:2,completed:1},{id:2,kind:"avaliacao",title:"Prova 1",class_id:"c1",class_name:"Lógica de Programação — ADS 2026.2",available_from:ago(1),due_at:ago(0),required:true,archived:false,students:3,started:3,completed:3}]);
    if(u.includes("/rpc/assignment_report")) return json({assignment:{id:1,kind:"atividade",title:"Lista 1",instructions:"Resolva.",class_id:"c1",class_name:"Lógica de Programação — ADS 2026.2",available_from:ago(2),due_at:new Date(Date.now()+3*864e5).toISOString(),required:true,result_rule:"so_nota"},students:[{id:"s1",name:"Ana Souza",items_total:2,items_done:2,attempts:3,last_attempt:ago(0),duration_ms:240000,score:null,max_score:null,submitted_at:null,status:"concluida"},{id:"s2",name:"Beto Lima",items_total:2,items_done:0,attempts:0,last_attempt:null,duration_ms:0,score:null,max_score:null,submitted_at:null,status:"nao_iniciada"}],exercises:[{exercise_id:"ch1",title:"Qual é o valor?",attempted:2,solved:1,attempts:4}],concepts:[{concept_id:"k1",title:"Variáveis",attempts:4,wrong:2},{concept_id:"k2",title:"Funções",attempts:1,wrong:1}]});
    if(u.includes("/rest/v1/assignment_items")) return json([{exercise_id:"ch1",position:1},{exercise_id:"bl1",position:2}]);
    if(u.includes("/rpc/concept_report")) return json({students_total:8,min_students:5,concepts:[{concept_id:"k1",title:"Variáveis",world_id:"w1",attempts:30,exercises:3,students:8,sufficient:true,error_rate:0.55,bom:2,em_desenvolvimento:2,dificuldade:3,nao_avaliado:1},{concept_id:"k2",title:"Funções",world_id:"w1",attempts:2,exercises:1,students:2,sufficient:false,error_rate:null,bom:0,em_desenvolvimento:0,dificuldade:0,nao_avaliado:2}],student_concepts:[{student_id:"s1",name:"Ana Souza",concept_id:"k1",attempts:6,exercises:3,score:0.6,level:"dificuldade"}],hardest_exercises:[{exercise_id:"ch1",title:"Qual é o valor?",attempts:10,errors:7,error_rate:0.7}],misconceptions:[{text:"confunde && com ||",count:5,students:3}],error_categories:[{category:"escolha_incorreta",count:9}],by_mode:[{mode:"livre",attempts:20,errors:9}],timeline:[{day:"2026-03-09",attempts:10,errors:5}]});
    if(u.includes("/rest/v1/attempts")) return json([{id:1,exercise_id:"ch1",passed:false,answer:"{\"selected\":1}",error_category:"escolha_incorreta",misconception:"confunde && com ||",mode:"livre",created_at:ago(1)}]);
    if(u.includes("/rpc/sync_gamification")) return json({bonus_xp:30,missions:[{id:"resolver-2",title:"Resolva 2 exercícios",description:"Resolva 2 exercícios hoje.",target:2,xp:30,progress:1,claimed:false},{id:"conceito",title:"Volte a um conceito difícil",description:"Resolva hoje um exercício de um conceito em que você já errou antes.",target:1,xp:30,progress:1,claimed:true}],new_worlds:[],worlds_done:[]});
    if(u.includes("/rest/v1/worlds")) return json([{id:"w1",title:"Mundo de teste",objective:"Aprender os primeiros conceitos.",position:1},{id:"w2",title:"Mundo futuro",objective:"Ainda sem lições.",position:2}]);
    if(u.includes("/rest/v1/exercise_concepts")) return json([{exercise_id:"ch1",concept_id:"k1",weight:1},{exercise_id:"bl1",concept_id:"k1",weight:1},{exercise_id:"cd1",concept_id:"k2",weight:1}]);
    if(u.includes("/rest/v1/concepts")) return json([{id:"k1",title:"Variáveis",description:"",world_id:"w1"},{id:"k2",title:"Funções",description:"",world_id:"w1"}]);
    if(u.includes("/rest/v1/modules")) return json([{id:"m1",title:"Primeiros passos",focus:"Entender algoritmos",intro:"Um algoritmo é uma sequência de passos.",example:"const x = 1;\nconsole.log(x);\n\nPasso a passo: mostra 1.",review:"Resumo da lição.",world_id:"w1",position:1},{id:"m2",title:"Fundamentos",focus:"Operações",intro:"",example:"",review:"",world_id:"w1",position:2}]);
    if(u.includes("/rest/v1/exercises")) return json(role==="professor"?exs:exs.filter(e=>e.published));
    if(u.includes("/rest/v1/profiles")) return u.includes("id=in.")?json(names):json({id:uid,name:role==="professor"?"Prof Lima":"Luis Antônio Santos Moura",role});
    if(u.includes("/rest/v1/exercise_progress")) return u.includes("user_id=in.")?json(classProgress):json([{exercise_id:"ch1",attempts:2,solved:true,first_try:false,xp:10},{exercise_id:"cd1",attempts:2,solved:false,first_try:false,xp:0}]);
    if(u.includes("/rest/v1/daily_activity")) return json([dayOffset(0),dayOffset(-1),dayOffset(-2)].map(day=>({day})));
    if(u.includes("/rpc/leaderboard")) return json([{pos:1,display_name:"Caio M.",total_xp:120,solved:6,is_me:false},{pos:2,display_name:"Bia R.",total_xp:60,solved:4,is_me:false},{pos:3,display_name:"Luis A.",total_xp:25,solved:2,is_me:true}]);
    if(u.includes("/rest/v1/classes")){ const c={id:"c1",name:"Lógica de Programação — ADS 2026.2",code:"ABC234",created_at:ago(5)}; return u.includes("teacher_id=eq.")?json([c]):(acc.includes("vnd.pgrst.object")?json(c):json([c])); }
    if(u.includes("/rest/v1/class_members")) return u.includes("class_id=eq.")?json(members):json(members.map(()=>({class_id:"c1"})));
    return json([]);
  });
  return ctx;
}

const pages=[
  {name:"entrar",role:"aluno",path:"/entrar",out:true},
  {name:"inicio",role:"aluno",path:"/",wait:"text=Missões de hoje"},
  {name:"mundos",role:"aluno",path:"/mundos",wait:"text=Mundo futuro"},
  {name:"mundo",role:"aluno",path:"/mundos/w1",wait:"text=Primeiros passos"},
  {name:"licao-intro",role:"aluno",path:"/licao/m1",wait:"text=O que você vai aprender"},
  {name:"licao-exemplo",role:"aluno",path:"/licao/m1?passo=exemplo",wait:"pre"},
  {name:"licao-pratica",role:"aluno",path:"/licao/m1?passo=interpretacao",wait:"text=Qual é o valor?"},
  {name:"licao-bloqueada",role:"aluno",path:"/licao/m2",wait:"text=ainda está bloqueada"},
  {name:"progresso",role:"aluno",path:"/progresso",wait:"text=Histórico de atividades"},
  {name:"conquistas",role:"aluno",path:"/conquistas",wait:"text=Missões de hoje"},
  {name:"ex-escolha",role:"aluno",path:"/exercicio/ch1",wait:"text=Antes de começar"},
  {name:"ex-lacuna",role:"aluno",path:"/exercicio/bl1",wait:"button[data-slot]"},
  {name:"ex-codigo",role:"aluno",path:"/exercicio/cd1",wait:".cm-content"},
  {name:"ex-interpretacao",role:"aluno",path:"/exercicio/int1",wait:"[aria-label=\x27Trecho de código\x27]"},
  {name:"ex-ordenacao",role:"aluno",path:"/exercicio/ord1",wait:"text=Verificar ordem"},
  {name:"ex-corrigir",role:"aluno",path:"/exercicio/fix1",wait:".cm-content"},
  {name:"ex-dicas",role:"aluno",path:"/exercicio/int1",wait:"[aria-label=\x27Trecho de código\x27]",hints:true},
  {name:"atividades",role:"aluno",path:"/atividades",wait:"text=Prova 1"},
  {name:"atividade-detalhe",role:"aluno",path:"/atividades/1",wait:"text=Qual é o valor?"},
  {name:"avaliacao",role:"aluno",path:"/atividades/2",wait:"text=Questão 3"},
  {name:"prof-atividades",role:"professor",path:"/professor/atividades",wait:"text=Prova 1"},
  {name:"prof-atividade-nova",role:"professor",path:"/professor/atividades/nova",wait:"text=Buscar exercício"},
  {name:"prof-atividade-relatorio",role:"professor",path:"/professor/atividades/1",wait:"text=Desempenho por conceito"},
  {name:"prof-aluno",role:"professor",path:"/professor/turmas/c1/alunos/s1",wait:"text=Visão do professor"},
  {name:"privacidade",role:"aluno",path:"/privacidade",wait:"text=Quais dados guardamos"},
  {name:"ajuda",role:"aluno",path:"/ajuda",wait:"text=Guia rápido para alunos e professores"},
  {name:"nao-encontrada",role:"aluno",path:"/pagina-que-nao-existe",wait:"text=Página não encontrada"},
  {name:"pesquisa",role:"aluno",path:"/pesquisa",wait:"text=Usabilidade da plataforma"},
  {name:"prof-pesquisa",role:"professor",path:"/professor/pesquisa",wait:"text=Dados insuficientes"},
  {name:"ranking",role:"aluno",path:"/ranking",wait:"table"},
  {name:"perfil",role:"aluno",path:"/perfil",wait:"text=Sequência diária"},
  {name:"prof-turmas",role:"professor",path:"/professor",wait:"text=ABC234"},
  {name:"prof-turma-geral",role:"professor",path:"/professor/turmas/c1",wait:"text=Precisam de atenção"},
  {name:"prof-turma-alunos",role:"professor",path:"/professor/turmas/c1",tab:"Alunos",wait:"text=Grade de progresso"},
  {name:"prof-turma-conceitos",role:"professor",path:"/professor/turmas/c1",tab:"Conceitos",wait:"text=O que revisar"},
  {name:"prof-turma-exerc",role:"professor",path:"/professor/turmas/c1",tab:"Exercícios",wait:"text=Todos os exercícios"},
  {name:"prof-exercicios",role:"professor",path:"/professor/exercicios",wait:"text=Rascunho"},
  {name:"prof-editor-codigo",role:"professor",path:"/professor/exercicios/novo",wait:"text=Casos de teste"},
  {name:"prof-editor-escolha",role:"professor",path:"/professor/exercicios/novo",kind:"Múltipla escolha",wait:"text=Alternativas"},
  {name:"prof-editor-interpretacao",role:"professor",path:"/professor/exercicios/novo",kind:"Interpretação de código",wait:"[aria-label=\x27Trecho de código\x27]"},
  {name:"prof-editor-ordenacao",role:"professor",path:"/professor/exercicios/novo",kind:"Ordenação",wait:"text=Passos na ordem certa"},
  {name:"prof-editor-corrigir",role:"professor",path:"/professor/exercicios/novo",kind:"Corrigir o erro",wait:"text=Código com defeito"},
  {name:"prof-editor-lacuna",role:"professor",path:"/professor/exercicios/novo",kind:"Completar a lacuna",wait:"text=Modelo com lacunas"},
];
const combos=[{label:"cel-claro",width:390,height:844,dark:false},{label:"cel-escuro",width:390,height:844,dark:true},{label:"pc-claro",width:1100,height:900,dark:false},{label:"pc-escuro",width:1100,height:900,dark:true}];
const only=process.argv[2]; // filtrar por nome
const results=[]; 
for(const combo of combos){
  for(const pg of pages){
    if(only && !pg.name.includes(only)) continue;
    const ctx=await ctxFor(pg.role,combo,pg.out);
    const p=await ctx.newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message));
    try{
      await p.goto(BASE+pg.path);
      if(pg.out) await p.waitForSelector("form");
      else await p.waitForSelector(pg.wait ? "main >> "+pg.wait.replace(/^/,"") : "main",{timeout:15000}).catch(async()=>{ await p.waitForTimeout(3000); });
      if(pg.tab) await p.click(`role=tab[name='${pg.tab}']`);
      if(pg.hints){ await p.click("button:has-text('Dica') >> nth=0"); await p.click("button:has-text('Dica do conceito')"); }
      if(pg.kind) await p.getByRole("radio",{name:new RegExp("^"+pg.kind)}).check();
      if(pg.wait && !pg.out) await p.waitForSelector(pg.wait,{timeout:8000}).catch(()=>{});
      await p.waitForTimeout(400);
      await p.addScriptTag({content:axeSrc});
      const r=await p.evaluate(async()=>{ const x=await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]}}); return x.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,n:v.nodes.length,nodes:v.nodes.slice(0,3).map(n=>({t:n.target.join(" "),s:(n.failureSummary||"").split("\n").slice(1,3).join(" | ").slice(0,200)}))})); });
      const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);
      await p.screenshot({path:`${OUT}/shots/${combo.label}-${pg.name}.png`,fullPage:true});
      results.push({combo:combo.label,page:pg.name,violations:r,overflow,errs});
    }catch(e){ results.push({combo:combo.label,page:pg.name,fatal:String(e).slice(0,200)}); }
    await ctx.close();
  }
}
fs.writeFileSync(OUT+"/audit.json",JSON.stringify(results,null,1));
// resumo agrupado por regra
const byRule={};
for(const r of results){ if(r.fatal){ console.log("FATAL",r.combo,r.page,r.fatal); continue;}
  if(r.overflow) console.log("ROLAGEM HORIZONTAL:",r.combo,r.page);
  if(r.errs?.length) console.log("ERRO DE PÁGINA:",r.combo,r.page,r.errs[0]);
  for(const v of r.violations){ const k=v.id; (byRule[k] ??= {impact:v.impact,help:v.help,where:new Set(),ex:null}).where.add(r.page+"@"+r.combo); byRule[k].ex ??= v.nodes[0]; } }
for(const [k,v] of Object.entries(byRule)) console.log(`\n[${v.impact}] ${k}: ${v.help}\n  em ${[...v.where].slice(0,6).join(", ")}${v.where.size>6?` (+${v.where.size-6})`:""}\n  ex: ${v.ex?.t} :: ${v.ex?.s}`);
if(!Object.keys(byRule).length) console.log("\nNenhuma violação do axe.");
await b.close();
// Falha (código 1) se houver violação, rolagem horizontal ou tela que não abriu.
process.exit(results.some((r) => r.fatal || r.overflow || r.violations?.length) ? 1 : 0);
