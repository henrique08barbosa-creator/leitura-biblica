// ===== Telas =====
const TABS=[["home","Biblioteca"],["goal","Metas"],["prog","Progresso"],["cfg","Config."]];
function render(){document.documentElement.dataset.theme=S.prefs.theme==="auto"?"":S.prefs.theme;
  nav.innerHTML=TABS.map(t=>`<button class="${tab===t[0]?"on":""}" onclick="if(tab!=='${t[0]}')POSE=(POSE+1)%3;tab='${t[0]}';render();scrollTo(0,0);if(tab==='home')Ov.falar(MSG.t)"><b>${ic(t[0],tab===t[0])}</b>${t[1]}</button>`).join("");
  app.innerHTML={home,prog:progress,goal:goals,cfg:settings}[tab]();Ov.monta()}
function abrirLivro(id){openB=id;const k=BOOKS[id].nt?"nt":"at";if(fechado(k))S.prefs.fechado={...S.prefs.fechado,[k]:false};if(S.prefs.filter!=="all"&&S.prefs.filter!==status(BOOKS[id]))S.prefs.filter="all";render();const e=document.getElementById("livro"+id);if(e)e.scrollIntoView({block:"start"})}
function continuar(){const p=proximo();if(!p)return"";
  return`<button class="cont" aria-label="Último lido: ${rf(...p.ult)}. Abrir ${p.b.name}" onclick="abrirLivro(${p.b.id})"><span class="mut">Último lido</span><b>${rf(...p.ult)}</b><span class="mut" aria-hidden="true">›</span></button>`}
/* Antigo e Novo Testamento abrem e fecham; a escolha fica salva */
const fechado=k=>!!(S.prefs.fechado&&S.prefs.fechado[k]);
function alterna(k){S.prefs.fechado={...S.prefs.fechado,[k]:!fechado(k)};Store.save();render()}
function secao(k,titulo,nt,livros){const f=fechado(k),bs=BOOKS.filter(b=>b.nt===nt),c=bs.filter(b=>status(b)==="completed").length;
  return`<h2 class="sec"><button aria-expanded="${!f}" onclick="alterna('${k}')"><span>${titulo}</span><small>${c} de ${bs.length} livros lidos</small><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></h2>${f?"":livros}`}
function home(){const F=[["all","Todos"],["not_started","Não iniciados"],["in_progress","Em andamento"],["completed","Concluídos"]];
  const de=nt=>BOOKS.filter(b=>b.nt===nt&&(S.prefs.filter==="all"||status(b)===S.prefs.filter)&&!(S.prefs.hide&&status(b)==="completed")).map(card).join(""),a=de(false),n=de(true);
  return`<div class="marca">BibleTrack</div>${msgCard()}${continuar()}<h1>Biblioteca</h1>
<div class="chips">${F.map(f=>`<button class="chip ${S.prefs.filter===f[0]?"on":""}" onclick="S.prefs.filter='${f[0]}';Store.save();render()">${f[1]}</button>`).join("")}<button class="chip ${S.prefs.hide?"on":""}" onclick="S.prefs.hide=!S.prefs.hide;Store.save();render()">Ocultar concluídos</button></div>
${a?secao("at","Antigo Testamento",false,a):""}${n?secao("nt","Novo Testamento",true,n):""}${a||n?"":'<div class="hint">Nenhum livro corresponde a este filtro.</div>'}`}
function card(b){const s=rs(b.id),n=s.size,p=Math.round(n/b.ch*100),o=openB===b.id,full=n>=b.ch;
  return`<div class="card book" id="livro${b.id}"><button class="fin ${full?"on":""}" title="${full?"Livro lido inteiro":"Marcar o livro inteiro como lido"}" aria-label="${full?"Livro lido inteiro":"Marcar o livro inteiro como lido"}" onclick="markAll(${b.id})">✓</button><button class="bh" onclick="openB=${o?"null":b.id};render()"><b>${b.name}</b><div class="mut">${n} de ${b.ch} capítulos lidos — ${p}%</div><div class="bar"><i style="width:${p}%"></i></div></button>${o?`
<div class="qk">${[1,4,10].map(k=>`<button class="chip" onclick="shortcut(${b.id},${k})">+${k}</button>`).join("")}<button class="chip w" onclick="askLast(${b.id})">✎ Último capítulo</button></div>
<div class="grid">${Array.from({length:b.ch},(_,i)=>`<button class="ch ${s.has(i+1)?"r":""}" aria-label="Capítulo ${i+1}" onclick="toggle(${b.id},${i+1})">${i+1}</button>`).join("")}</div>`:""}</div>`}
const st=(l,v,s="")=>`<div class="card"><div class="big">${v}</div><div class="mut">${l}</div><div class="mut">${s}</div></div>`;
function progress(){const p=prog(),s=stats();
  return hdr("Progresso","Acompanhe seu ritmo de leitura.","f1")+`
<div class="card"><div class="row"><span class="mut">Progresso da Bíblia</span><span class="big">${p.pct}%</span></div><div class="bar"><i style="width:${p.pct}%"></i></div>
<div class="g3" style="margin-top:12px">${[["Lidos",p.r],["Restantes",p.rem],["Total",TOTAL],["Concluídos",p.done+" livros"],["Em andamento",p.inp+" livros"],["Não iniciados",p.ns+" livros"]].map(x=>`<div><div class="big" style="font-size:17px">${x[1]}</div><div class="mut">${x[0]}</div></div>`).join("")}</div></div>
<h2>Estatísticas</h2><div class="g3">${st("Lidos hoje",s.today)}${st("Últimos 7 dias",s.l7)}${st("Últimos 30 dias",s.l30)}${st("Média por dia corrido",s.cal.toFixed(1),"últimos 30 dias")}${st("Média por dia de leitura",s.rday.toFixed(1),"últimos 30 dias")}${st("Maior sequência",s.streak,"dias seguidos")}</div>
<h2>Evolução acumulada</h2><div class="chips">${[[7,"7 dias"],[30,"30 dias"],[90,"90 dias"],[0,"Tudo"]].map(x=>`<button class="chip ${period===x[0]?"on":""}" onclick="period=${x[0]};render()">${x[1]}</button>`).join("")}</div>${chart()}
${s.has?"":'<p class="sub">Estatísticas e gráfico são construídos conforme você registra leituras. Nenhum dado fictício é criado.</p>'}`}
const fs2=d=>new Date(d).toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"}),nf=x=>x.toFixed(1).replace(".",","),tile=(v,l)=>`<div class="t"><div class="v">${v}</div><div class="mut">${l}</div></div>`,sec=(t,s,tiles)=>`<h2>${t}</h2><p class="sub" style="margin:-4px 4px 8px">${s}</p><div class="card"><div class="g3">${tiles.join("")}</div></div>`;
function goals(){const g=S.goal,p=prog(),pc=pace(),hd=hdr("Metas","Defina seu ritmo e acompanhe a previsão.","s1");
  if(tmp.form||!g)return hd+goalForm();
  const rd=g.rd,tgt=g.date?new Date(g.date+"T23:59:59"):null,av=tgt?countDays(tgt,rd):0,req=tgt?(av>0?Math.ceil(p.rem/av):p.rem):null,nd=g.cpd?Math.ceil(p.rem/g.cpd):null,est=g.cpd&&p.rem?dateFor(nd,rd):null;
  const dias={all:"todos os dias",weekdays:"dias úteis"}[rd[0]]||rd.map(d=>DL[DAYS.indexOf(d)]).join(", ");
  let verdict="";if(est&&tgt)verdict=est<=tgt?"Lendo "+g.cpd+" por dia, você termina antes da data escolhida.":"Lendo "+g.cpd+" por dia, você termina depois da data escolhida. Para chegar na data, seriam "+req+" por dia.";
  const rt=[tile(pc?nf(pc)+" cap./dia":"Sem dados","Quanto você lê hoje (média dos últimos 30 dias, nos dias em que lê)")];
  if(pc&&g.cpd){const d=pc-g.cpd;rt.push(tile(nf(Math.abs(d))+" cap./dia",d>=0?"acima da sua meta diária":"abaixo da sua meta diária"))}
  if(pc&&req!==null&&av>0){const d=pc-req;rt.push(tile(nf(Math.abs(d))+" cap./dia",d>=0?"acima do necessário para a data":"abaixo do necessário para a data"))}
  if(pc&&p.rem)rt.push(tile(fs2(dateFor(Math.ceil(p.rem/pc),rd)),"Mantendo seu ritmo atual, você termina em"));
  return hd+`<div class="card"><div class="row"><b>Sua meta</b><span><button class="chip" onclick="tmp.form=1;render()">Editar</button> <button class="chip" onclick="excluirMeta()">Excluir</button></span></div>
<div class="big" style="margin-top:6px">Faltam ${p.rem} capítulos</div><div class="bar"><i style="width:${p.pct}%"></i></div><p class="mut">${p.pct}% da Bíblia lida · Você planeja ler ${dias}</p>${verdict?`<p class="msg"><b>${verdict}</b></p>`:""}</div>
${tgt?sec("Meta por data","Quanto ler por dia para terminar na data escolhida.",[tile(fs2(g.date+"T12:00"),"Você quer terminar em"),tile(av+(av===1?" dia":" dias"),"Dias de leitura até lá"),tile(av>0?req+" cap./dia":"Data já passou","Para chegar na data, leia por dia")]):""}
${g.cpd?sec("Meta por quantidade","Quando você termina lendo sempre a mesma quantidade por dia.",[tile(g.cpd+" cap./dia","Sua meta por dia"),tile(nd+(nd===1?" dia":" dias"),"Dias de leitura para terminar"),tile(est?fs2(est):"Concluída","Você termina em")]):""}
${sec("Seu ritmo","Comparação com o que você realmente leu.",rt)}
<details style="margin-top:18px"><summary class="mut" style="cursor:pointer">Simulação de cenários (não altera sua meta)</summary><div class="g4" style="margin-top:10px">${[3,4,5,6].map(k=>{const n=Math.ceil(p.rem/k);return tile(n+" dias","Lendo "+k+" cap./dia"+(p.rem?", termina em "+new Date(dateFor(n,rd)).toLocaleDateString("pt-BR"):""))}).join("")}</div></details>`}
function excluirMeta(){modal('<b>Excluir a meta?</b><p class="msg">Seu progresso de leitura continua salvo.</p>',[["Cancelar","o",()=>dlg.close()],["Excluir","d",()=>{S.goal=null;Store.save();dlg.close();render()}]])}
function gs(){const g=S.goal||{};return{m:tmp.mode||(g.rd?(g.rd[0]==="all"?"all":g.rd[0]==="weekdays"?"weekdays":"custom"):"all"),cd:tmp.days||(g.rd&&!["all","weekdays"].includes(g.rd[0])?g.rd:["seg","ter","qua","qui","sex"])}}
function cap(){const x=document.getElementById("gc"),y=document.getElementById("gd");if(x)tmp.cpd=x.value;if(y)tmp.gd=y.value}
function gset(k,v){cap();tmp[k]=v;render()}
function toggleDay(d){cap();const c=gs().cd;tmp.days=c.includes(d)?c.filter(x=>x!==d):[...c,d];tmp.mode="custom";render()}
function goalForm(){const g=S.goal||{},{m,cd}=gs();
  return`<div class="card"><p class="mut">Preencha um campo ou os dois.</p><label class="mut">Capítulos por dia</label><input id="gc" type="number" min="1" placeholder="Ex.: 4" value="${tmp.cpd??g.cpd??""}">
<label class="mut" style="display:block;margin-top:10px">Concluir até</label><input id="gd" type="date" value="${tmp.gd??g.date??""}">
<p class="mut">Dias de leitura</p><div class="chips">${[["all","Todos os dias"],["weekdays","Dias úteis"],["custom","Personalizado"]].map(x=>`<button class="chip ${m===x[0]?"on":""}" onclick="gset('mode','${x[0]}')">${x[1]}</button>`).join("")}</div>
${m==="custom"?`<div class="chips">${DAYS.map((d,i)=>`<button class="chip ${cd.includes(d)?"on":""}" onclick="toggleDay('${d}')">${DL[i]}</button>`).join("")}</div>`:""}
<p id="ge" class="msg" style="color:var(--dg)"></p><div style="display:flex;gap:8px"><button class="btn o" onclick="tmp={};render()">Cancelar</button><button class="btn" onclick="saveGoal()">Salvar meta</button></div></div>`}
function saveGoal(){const {m,cd}=gs(),ge=document.getElementById("ge"),rd=m==="all"?["all"]:m==="weekdays"?["weekdays"]:cd,a=document.getElementById("gc").value,v=document.getElementById("gd").value,n=+a;
  if(m==="custom"&&!cd.length){ge.textContent="Selecione ao menos um dia.";return}
  if(!a&&!v){ge.textContent="Informe a quantidade por dia, a data, ou os dois.";return}
  if(a&&!(n>=1)){ge.textContent="A quantidade por dia deve ser 1 ou mais.";return}
  S.goal={cpd:a?n:null,date:v||null,rd};tmp={};Store.save();render()}
function settings(){const T=[["light","Claro"],["dark","Escuro"],["auto","Automático"]];
  return`<h1>Configurações</h1><h2>Aparência</h2><div class="chips">${T.map(x=>`<button class="chip ${S.prefs.theme===x[0]?"on":""}" onclick="S.prefs.theme='${x[0]}';Store.save();render()">${x[1]}</button>`).join("")}</div>
<h2>Perfil</h2><label class="mut">Nome de exibição (opcional)</label><input value="${esc(S.prefs.name)}" onchange="S.prefs.name=this.value.trim();Store.save()">
<h2>Dados</h2><p class="mut" style="margin:0 0 10px">Tudo fica salvo só neste aparelho. Guarde um backup de vez em quando.</p><div class="chips"><button class="chip" onclick="baixar('bibletrack-'+day(Date.now())+'.json',backup(),'application/json')">Salvar backup</button><button class="chip" onclick="tmp.out=backup();render()">Ver backup em texto</button><button class="chip" onclick="baixar('bibletrack-historico.csv','\\ufeff'+csv(),'text/csv')">Exportar CSV (histórico)</button><button class="chip" onclick="tmp.imp=1;render()">Importar</button></div>
${tmp.out?`<textarea id="o" readonly>${esc(tmp.out)}</textarea><button class="btn o" onclick="o.select();navigator.clipboard&&navigator.clipboard.writeText(o.value)">Copiar</button>`:""}
${tmp.imp?`<p class="msg">Escolha o arquivo de backup ou cole o JSON exportado (o do app antigo também serve). Os dados atuais serão substituídos.</p><input type="file" accept=".json,application/json" style="margin-bottom:8px" onchange="lerArquivo(this)"><textarea id="i"></textarea><p id="ie" class="msg" style="color:var(--dg)"></p><button class="btn" onclick="doImport()">Validar e importar</button>`:""}
${instalado()?"":`<h2>Instalar no celular</h2><p class="mut"><b>iPhone:</b> abra no Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.<br><b>Android:</b> abra no Chrome, toque no menu ⋮ e em “Instalar app”.</p>`}
<h2>Reiniciar progresso</h2><button class="btn o" style="color:var(--dg)" onclick="reset1()">Reiniciar…</button>`}
const instalado=()=>navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
const backup=()=>JSON.stringify({version:1,exported_at:new Date().toISOString(),...S},null,1);
async function baixar(nome,texto,tipo){const f=new File([texto],nome,{type:tipo});
  /* no celular abre a folha de compartilhar (Arquivos, Drive…); no computador baixa direto */
  if(matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==="AbortError")return}}
  const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}
async function lerArquivo(el){const f=el.files[0];if(f)i.value=await f.text()}
function csv(){return"livro,capitulo,evento,metodo,data\n"+S.hist.map(h=>[`"${BOOKS[h.b].name}"`,h.c,h.t,h.m,h.d].join(",")).join("\n")}
function doImport(){let d;try{d=JSON.parse(i.value)}catch(e){return ie.textContent="JSON inválido."}
  if(!d||typeof d.read!=="object"||Array.isArray(d.read))return ie.textContent="Estrutura inválida: campo 'read' ausente.";
  const read={};for(const k in d.read){const b=BOOKS[+k];if(!b||!Array.isArray(d.read[k]))continue;read[k]=[...new Set(d.read[k].filter(c=>Number.isInteger(c)&&c>=1&&c<=b.ch))]}
  const gl=d.goal,goal=gl&&typeof gl==="object"&&(gl.cpd>0||gl.date)?{cpd:+gl.cpd||null,date:/^\d{4}-\d{2}-\d{2}$/.test(gl.date)?gl.date:null,rd:Array.isArray(gl.rd)&&gl.rd.length&&gl.rd.every(x=>x==="all"||x==="weekdays"||DAYS.includes(x))?gl.rd:["all"]}:null,md=d.med||{},med={q:md.q&&typeof md.q==="object"?md.q:{},ref:Array.isArray(md.ref)?md.ref:[]};
  S={read,hist:Array.isArray(d.hist)?d.hist.filter(h=>BOOKS[h.b]&&h.d):[],goal,med,prefs:{...S.prefs,...(d.prefs||{})}};Store.save();tmp={};escondeAviso();render()}
function reset1(){modal(`<b>Reiniciar progresso</b><p class="msg">Esta ação não pode ser desfeita.</p><label><input type="radio" name="sc" value="r" checked style="width:auto"> Apenas leituras (mantém histórico e meta)</label><br><label><input type="radio" name="sc" value="a" style="width:auto"> Tudo (leituras, histórico e meta)</label>`,[["Cancelar","o",()=>dlg.close()],["Reiniciar","d",()=>{const all=document.querySelector("[name=sc]:checked").value==="a";S.read={};escondeAviso();if(all){S.hist=[];S.goal=null}Store.save();dlg.close();render()}]])}
