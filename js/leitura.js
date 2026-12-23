// ===== Regras de leitura =====
function toggle(id,c){const s=rs(id),t=s.has(c)?"unmark":"mark";t==="mark"?s.add(c):s.delete(c);setRead(id,s);log(id,c,t,"tap");Store.save();render()}
function shortcut(id,n){const s=rs(id),b=BOOKS[id];let add=0;for(let c=lastConsec(s)+1;c<=b.ch&&add<n;c++)if(!s.has(c)){s.add(c);log(id,c,"mark","shortcut");add++}setRead(id,s);Store.save();render()}
function updateLast(id,t){const s=rs(id),aff=[...s].filter(c=>c>t);
  const apply=()=>{for(let c=1;c<=t;c++)if(!s.has(c)){s.add(c);log(id,c,"mark","update_last")}aff.forEach(c=>{s.delete(c);log(id,c,"unmark","update_last")});setRead(id,s);Store.save();dlg.close();render()};
  if(aff.length){modal(`<b>Capítulos posteriores serão desmarcados</b><p class="msg">Serão desmarcados em ${BOOKS[id].name}: ${aff.join(", ")}. Esta ação não pode ser desfeita.</p>`,[["Cancelar","o",()=>dlg.close()],["Confirmar","d",apply]])}else apply()}
function markAll(id){const b=BOOKS[id],s=rs(id),full=s.size>=b.ch;
  const apply=()=>{if(full){[...s].forEach(c=>log(id,c,"unmark","book"));s.clear()}else for(let c=1;c<=b.ch;c++)if(!s.has(c)){s.add(c);log(id,c,"mark","book")}setRead(id,s);Store.save();dlg.close();render()};
  modal(full?`<b>Desmarcar ${b.name}?</b><p class="msg">Remove os ${b.ch} capítulos lidos deste livro. Esta ação não pode ser desfeita.</p>`:`<b>Li ${b.name} inteiro</b><p class="msg">Marca todos os ${b.ch} capítulos como lidos${s.size?` (${s.size} já estavam marcados)`:""}.</p>`,[["Cancelar","o",()=>dlg.close()],[full?"Desmarcar":"Marcar tudo",full?"d":"",apply]])}
function askLast(id){const b=BOOKS[id];modal(`<b>Último capítulo lido — ${b.name}</b><p class="msg">Marca de 1 até o número informado.</p><input id="lc" type="number" min="1" max="${b.ch}" placeholder="1 a ${b.ch}"><p id="le" class="msg" style="color:var(--dg)"></p>`,[["Cancelar","o",()=>dlg.close()],["Atualizar","",()=>{const v=+document.getElementById("lc").value;if(!Number.isInteger(v)||v<1||v>b.ch){le.textContent=`Informe um inteiro entre 1 e ${b.ch}.`;return}updateLast(id,v)}]])}
function modal(h,btns){dlg.innerHTML=h+'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px" id="mb"></div>';btns.forEach(([t,c,f])=>{const b=document.createElement("button");b.className="btn "+c;b.textContent=t;b.onclick=f;mb.appendChild(b)});dlg.showModal()}
// ===== Estatísticas =====
function prog(){let r=0,done=0,inp=0,ns=0;BOOKS.forEach(b=>{const n=rs(b.id).size;r+=n;n===0?ns++:n>=b.ch?done++:inp++});return{r,rem:TOTAL-r,pct:Math.round(r/TOTAL*100),done,inp,ns}}
function status(b){const n=rs(b.id).size;return n===0?"not_started":n>=b.ch?"completed":"in_progress"}
function stats(){const m=S.hist.filter(h=>h.t==="mark"),now=Date.now(),td=day(now),ago=n=>now-n*864e5;
  const l7=m.filter(h=>new Date(h.d)>=ago(7)).length,m30=m.filter(h=>new Date(h.d)>=ago(30)),l30=m30.length;
  const rd=new Set(m30.map(h=>day(h.d))).size,all=[...new Set(m.map(h=>day(h.d)))].sort();let mx=all.length?1:0,cur=1;
  for(let i=1;i<all.length;i++){cur=Math.round((new Date(all[i])-new Date(all[i-1]))/864e5)===1?cur+1:1;mx=Math.max(mx,cur)}
  return{today:m.filter(h=>day(h.d)===td).length,l7,l30,cal:l30/30,rday:rd?l30/rd:0,streak:mx,has:m.length>0}}
function evolution(){const d={};S.hist.forEach(h=>{const k=day(h.d);d[k]=(d[k]||0)+(h.t==="mark"?1:-1)});let c=0;const pts=Object.keys(d).sort().map(k=>({k,c:c+=d[k]}));
  if(!period)return pts;const cut=day(Date.now()-period*864e5);return pts.filter(p=>p.k>=cut)}
function chart(){const p=evolution();if(!p.length)return'<div class="hint">Sem histórico suficiente ainda.</div>';
  const W=320,H=140,mx=Math.max(...p.map(x=>x.c),1),mn=Math.min(...p.map(x=>x.c),0),X=i=>p.length>1?10+i*(W-20)/(p.length-1):W/2,Y=v=>H-14-(v-mn)/(mx-mn||1)*(H-28);
  return`<div class="card"><svg viewBox="0 0 ${W} ${H}" width="100%"><polyline fill="none" stroke="var(--ac)" stroke-width="2" points="${p.map((x,i)=>X(i)+","+Y(x.c)).join(" ")}"/>${p.length===1?`<circle cx="${X(0)}" cy="${Y(p[0].c)}" r="4" fill="var(--ac)"/>`:""}<text x="10" y="12" font-size="10" fill="var(--mf)">${mx} cap.</text><text x="10" y="${H-2}" font-size="10" fill="var(--mf)">${p[0].k.split("-").reverse().slice(0,2).join("/")}</text><text x="${W-10}" y="${H-2}" font-size="10" text-anchor="end" fill="var(--mf)">${p[p.length-1].k.split("-").reverse().slice(0,2).join("/")}</text></svg></div>`}
// ===== Metas =====
function isDay(d,rd){if(!rd||!rd.length||rd[0]==="all")return true;if(rd[0]==="weekdays")return d.getDay()>0&&d.getDay()<6;return rd.includes(DAYS[d.getDay()])}
function countDays(to,rd){const c=new Date();c.setHours(0,0,0,0);let n=0;while(c<=to){if(isDay(c,rd))n++;c.setDate(c.getDate()+1)}return n}
function dateFor(need,rd){const c=new Date();c.setHours(0,0,0,0);let n=0,i=0;while(i++<36500){if(isDay(c,rd)&&++n>=need)break;c.setDate(c.getDate()+1)}return c}
const fd=d=>new Date(d).toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});
function pace(){const s=stats();return s.rday}
