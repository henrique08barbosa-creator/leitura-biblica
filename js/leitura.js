// ===== Regras de leitura =====
/* Desfazer: guarda como o livro e o histórico estavam antes da última marcação */
let volta=null,tAviso=0;
function guarda(id){return{id,read:[...(S.read[id]||[])],n:S.hist.length}}
function avisaDesfazer(g,texto){volta=g;const t=document.getElementById("toast");t.innerHTML=`<span>${texto}</span><button onclick="desfaz()">Desfazer</button>`;t.classList.add("on");clearTimeout(tAviso);tAviso=setTimeout(escondeAviso,7000)}
function escondeAviso(){volta=null;clearTimeout(tAviso);document.getElementById("toast").classList.remove("on")}
function desfaz(){if(!volta)return;S.read[volta.id]=volta.read;S.hist.length=volta.n;escondeAviso();Store.save();render()}
function toggle(id,c){const g=guarda(id),s=rs(id),t=s.has(c)?"unmark":"mark";t==="mark"?s.add(c):s.delete(c);setRead(id,s);log(id,c,t,"tap");Store.save();render();avisaDesfazer(g,`${BOOKS[id].name} ${c} ${t==="mark"?"marcado como lido":"desmarcado"}`);if(t==="mark")Ov.comemorar()}
function shortcut(id,n){const g=guarda(id),s=rs(id),b=BOOKS[id];let add=0;for(let c=lastConsec(s)+1;c<=b.ch&&add<n;c++)if(!s.has(c)){s.add(c);log(id,c,"mark","shortcut");add++}setRead(id,s);Store.save();render();if(add){avisaDesfazer(g,`${add} capítulo${add>1?"s":""} de ${BOOKS[id].name} marcado${add>1?"s":""}`);Ov.comemorar()}}
function updateLast(id,t){const g=guarda(id),s=rs(id),aff=[...s].filter(c=>c>t);
  const apply=()=>{for(let c=1;c<=t;c++)if(!s.has(c)){s.add(c);log(id,c,"mark","update_last")}aff.forEach(c=>{s.delete(c);log(id,c,"unmark","update_last")});setRead(id,s);Store.save();dlg.close();render();avisaDesfazer(g,`${BOOKS[id].name} atualizado até o capítulo ${t}`)};
  if(aff.length){modal(`<b>Capítulos posteriores serão desmarcados</b><p class="msg">Serão desmarcados em ${BOOKS[id].name}: ${aff.join(", ")}.</p>`,[["Cancelar","o",()=>dlg.close()],["Confirmar","d",apply]])}else apply()}
function markAll(id){const g=guarda(id),b=BOOKS[id],s=rs(id),full=s.size>=b.ch;
  const apply=()=>{if(full){[...s].forEach(c=>log(id,c,"unmark","book"));s.clear()}else for(let c=1;c<=b.ch;c++)if(!s.has(c)){s.add(c);log(id,c,"mark","book")}setRead(id,s);Store.save();dlg.close();render();avisaDesfazer(g,full?`${b.name} desmarcado`:`${b.name} marcado inteiro`);if(!full)Ov.comemorar()};
  modal(full?`<b>Desmarcar ${b.name}?</b><p class="msg">Remove os ${b.ch} capítulos lidos deste livro.</p>`:`<b>Li ${b.name} inteiro</b><p class="msg">Marca todos os ${b.ch} capítulos como lidos${s.size?` (${s.size} já estavam marcados)`:""}.</p>`,[["Cancelar","o",()=>dlg.close()],[full?"Desmarcar":"Marcar tudo",full?"d":"",apply]])}
function askLast(id){const b=BOOKS[id];modal(`<b>Último capítulo lido — ${b.name}</b><p class="msg">Marca de 1 até o número informado.</p><input id="lc" type="number" min="1" max="${b.ch}" placeholder="1 a ${b.ch}"><p id="le" class="msg" style="color:var(--dg)"></p>`,[["Cancelar","o",()=>dlg.close()],["Atualizar","",()=>{const v=+document.getElementById("lc").value;if(!Number.isInteger(v)||v<1||v>b.ch){le.textContent=`Informe um inteiro entre 1 e ${b.ch}.`;return}updateLast(id,v)}]])}
function modal(h,btns){dlg.innerHTML=h+'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px" id="mb"></div>';btns.forEach(([t,c,f])=>{const b=document.createElement("button");b.className="btn "+c;b.textContent=t;b.onclick=f;mb.appendChild(b)});dlg.showModal()}
// ===== Estatísticas =====
function prog(){let r=0,done=0,inp=0,ns=0;BOOKS.forEach(b=>{const n=rs(b.id).size;r+=n;n===0?ns++:n>=b.ch?done++:inp++});return{r,rem:TOTAL-r,pct:Math.round(r/TOTAL*100),done,inp,ns}}
function status(b){const n=rs(b.id).size;return n===0?"not_started":n>=b.ch?"completed":"in_progress"}
/* Leituras que contam: desmarcar no mesmo dia corrige um engano e tira da conta;
   desmarcar em outro dia (para reler, por exemplo) mantém a leitura antiga no histórico */
function marcas(){const vivas=new Set(),ult={};S.hist.forEach(h=>{const k=h.b+"-"+h.c;if(h.t==="mark"){vivas.add(h);ult[k]=h}else if(ult[k]){if(day(ult[k].d)===day(h.d))vivas.delete(ult[k]);delete ult[k]}});return[...vivas]}
/* Onde continuar: o livro da última leitura; se já acabou, o próximo livro com capítulo por ler */
function proximo(){if(!Object.values(S.read).some(a=>a.length))return null;const m=marcas().filter(h=>rs(h.b).has(h.c)),u=m[m.length-1];
  const ini=BOOKS.find(x=>status(x)==="in_progress")||[...BOOKS].reverse().find(x=>rs(x.id).size),ult=u?[u.b,u.c]:[ini.id,Math.max(...S.read[ini.id])],b=ult[0];
  for(let i=0;i<BOOKS.length;i++){const k=BOOKS[(b+i)%BOOKS.length],s=rs(k.id);if(s.size>=k.ch)continue;
    let c=i===0?ult[1]+1:1;while(c<=k.ch&&s.has(c))c++;if(c>k.ch){c=1;while(s.has(c))c++}return{b:k,c,ult}}return null}
/* Registro de leituras antigas: um dia com mais de 30 capítulos não é leitura daquele dia.
   Conta no progresso, mas fica fora do gráfico, das estatísticas e do ritmo.
   Nesse dia, só valem os grupos pequenos (até 10), separados dos demais por 15 minutos ou mais. */
const LIMITE_DIA=30;
function leituras(){const dias={},fora=new Set();marcas().forEach(h=>(dias[day(h.d)]=dias[day(h.d)]||[]).push(h));
  for(const k in dias){const d=dias[k];if(d.length<=LIMITE_DIA)continue;const o=[...d].sort((a,b)=>new Date(a.d)-new Date(b.d)),g=[];
    o.forEach((h,i)=>{if(!i||new Date(h.d)-new Date(o[i-1].d)>=9e5)g.push([]);g[g.length-1].push(h)});
    const bons=g.filter(x=>x.length<=10),n=bons.reduce((a,x)=>a+x.length,0),usa=n<=LIMITE_DIA?new Set(bons.flat()):new Set();
    d.forEach(h=>{if(!usa.has(h))fora.add(h)})}
  return marcas().filter(h=>!fora.has(h))}
function stats(){const m=leituras(),now=Date.now(),td=day(now),ago=n=>now-n*864e5;
  const l7=m.filter(h=>new Date(h.d)>=ago(7)).length,m30=m.filter(h=>new Date(h.d)>=ago(30)),l30=m30.length;
  const rd=new Set(m30.map(h=>day(h.d))).size,all=[...new Set(m.map(h=>day(h.d)))].sort();let mx=all.length?1:0,cur=1;
  for(let i=1;i<all.length;i++){cur=Math.round((new Date(all[i])-new Date(all[i-1]))/864e5)===1?cur+1:1;mx=Math.max(mx,cur)}
  return{today:m.filter(h=>day(h.d)===td).length,l7,l30,cal:l30/30,rday:rd?l30/rd:0,streak:mx,has:m.length>0,antigas:marcas().length-m.length}}
/* Gráfico de pontos: um por dia, mais forte quanto mais capítulos; sem leitura, sem ponto */
const nivel=n=>n>=10?4:n>=6?3:n>=3?2:1,FORCA=[0,.38,.6,.8,1];
const maisDias=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const capT=n=>n+(n===1?" capítulo":" capítulos");
function porDia(){const o={};leituras().forEach(h=>{const k=day(h.d);o[k]=(o[k]||0)+1});return o}
function verDia(k,n){const e=document.getElementById("gdia");if(e)e.textContent=new Date(k+"T12:00").toLocaleDateString("pt-BR",{weekday:"short",day:"numeric",month:"long"})+": "+(n?capT(n)+(n===1?" lido":" lidos"):"sem leitura")}
/* bloco de semanas: colunas = semanas, linhas = domingo a sábado */
function bloco(ini,semanas,desde,hoje,m){const C=12,X=24,Y=13;let s="",mes=-1;
  for(let w=0;w<semanas;w++){const dom=maisDias(ini,w*7);if(dom.getMonth()!==mes){if(w<semanas-1&&(w||maisDias(dom,14).getMonth()===dom.getMonth()))s+=`<text x="${X+w*C}" y="8">${dom.toLocaleDateString("pt-BR",{month:"short"}).replace(".","")}</text>`;mes=dom.getMonth()}
    for(let i=0;i<7;i++){const d=maisDias(dom,i);if(d<desde||d>hoje)continue;const k=day(d),n=m[k]||0,x=X+w*C+6,y=Y+i*C+6;
      s+=(n?`<circle cx="${x}" cy="${y}" r="4.7" fill="var(--ac)" fill-opacity="${FORCA[nivel(n)]}"/>`:`<circle cx="${x}" cy="${y}" r="1" fill="var(--mf)" fill-opacity=".45"/>`)+`<rect x="${x-6}" y="${y-6}" width="12" height="12" fill="transparent" onclick="verDia('${k}',${n})"/>`}}
  return`<svg class="pts" viewBox="0 0 ${X+semanas*C} ${Y+7*C}" aria-hidden="true">${[["seg",1],["qua",3],["sex",5]].map(([t,i])=>`<text x="0" y="${Y+i*C+9}">${t}</text>`).join("")}${s}</svg>`}
function pontos(){const m=porDia(),hoje=new Date();hoje.setHours(12,0,0,0);const dom=maisDias(hoje,-hoje.getDay()),per=[30,182,365].includes(S.prefs.per)?S.prefs.per:365;let g,desde;
  if(per===30){desde=maisDias(hoje,-29);const ini=maisDias(desde,-desde.getDay());g=`<div class="cal">${DL.map(d=>`<small>${d[0]}</small>`).join("")}`;
    for(let d=ini;d<=hoje;d=maisDias(d,1)){if(d<desde){g+="<i></i>";continue}const k=day(d),n=m[k]||0;g+=`<button aria-label="Dia ${d.getDate()}: ${n?capT(n):"sem leitura"}" onclick="verDia('${k}',${n})"${n?` class="l" style="--f:${FORCA[nivel(n)]*100}%"`:""}>${d.getDate()}</button>`}g+="</div>"}
  else{const sem=per===365?52:26,ini=maisDias(dom,-(sem-1)*7);desde=ini;g="";for(let b=0;b<sem;b+=26)g+=bloco(maisDias(ini,b*7),26,desde,hoje,m)}
  const d0=day(desde),ks=Object.keys(m).filter(k=>k>=d0),tot=ks.reduce((a,k)=>a+m[k],0);
  return`<div class="card"><div class="seg" role="group" aria-label="Período">${[[30,"30 dias"],[182,"6 meses"],[365,"1 ano"]].map(x=>`<button aria-pressed="${per===x[0]}" onclick="S.prefs.per=${x[0]};Store.save();render()">${x[1]}</button>`).join("")}</div>${g}
<div class="leg"><span id="gdia" role="status">${ks.length?`${ks.length} ${ks.length===1?"dia":"dias"} com leitura, ${capT(tot)}`:"Marque um capítulo e o primeiro ponto aparece aqui."}</span><span class="esc" aria-hidden="true">menos ${[1,2,3,4].map(i=>`<i style="opacity:${FORCA[i]}"></i>`).join("")} mais</span></div></div>`}
// ===== Metas =====
function isDay(d,rd){if(!rd||!rd.length||rd[0]==="all")return true;if(rd[0]==="weekdays")return d.getDay()>0&&d.getDay()<6;return rd.includes(DAYS[d.getDay()])}
function countDays(to,rd){const c=new Date();c.setHours(0,0,0,0);let n=0;while(c<=to){if(isDay(c,rd))n++;c.setDate(c.getDate()+1)}return n}
function dateFor(need,rd){const c=new Date();c.setHours(0,0,0,0);let n=0,i=0;while(i++<36500){if(isDay(c,rd)&&++n>=need)break;c.setDate(c.getDate()+1)}return c}
const fd=d=>new Date(d).toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});
function pace(){const s=stats();return s.rday}
