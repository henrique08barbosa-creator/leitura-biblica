// ===== Mascote: ovelha em camadas (corpo, orelhas e pálpebras) e mensagens =====
var POSE=0;
const EXPR={f:"happy",v:"calm",q:"thinking",s:"welcome",w:"welcome",t:"celebrate",b:"celebrate",p:"happy"};
const hdr=(t,sb,id)=>`<div class="ph"><div><h1>${t}</h1><p class="sub">${sb}</p></div>${mascotHtml(id)}</div>`;
function mascotHtml(id){const e=EXPR[id[0]]||"happy";
  return`<div class="sheep s-${e}" aria-hidden="true"><div class="sh-in"><div class="sh-base p${POSE}"></div><div class="sh-ear l" style="left:0.000%;top:10.306%;width:35.855%;height:13.673%;transform-origin:96.24% 57.46%"></div><div class="sh-ear r" style="left:66.425%;top:17.347%;width:33.575%;height:17.755%;transform-origin:1.54% 29.31%"></div><div class="sh-lid" style="left:36.995%;top:15.204%;width:12.435%;height:12.857%"></div><div class="sh-lid" style="left:48.601%;top:16.837%;width:12.021%;height:12.449%"></div></div></div>`}
let MSG=null;
function ctxNow(){const p=prog(),m=S.hist.filter(h=>h.t==="mark"),l=m.length?Math.max(...m.map(h=>+new Date(h.d))):null;return{r:p.r,t:stats().today,d:p.done,away:l?Math.floor((Date.now()-l)/864e5):null}}
function pickMsg(){const c=ctxNow();S.mh=S.mh||[];const ok=MB.filter(m=>m[1]===0||m[1](c)),typ=id=>(MB.find(m=>m[0]===id)||[])[3],lastT=typ(S.mh[S.mh.length-1]);
  let p=ok.filter(m=>!S.mh.includes(m[0]));if(!p.length)p=ok.filter(m=>m[0]!==S.mh[S.mh.length-1]);
  /* mais frases amigáveis; versículo só uma vez ou outra (cerca de 1 em 3); mensagens do momento (hora, dia, leitura) têm prioridade */
  const cc=p.filter(m=>m[1]!==0);let d;if(cc.length&&Math.random()<.45)d=cc;else{const wv=Math.random()<.34;d=p.filter(m=>(m[3]==="v")===wv);if(!d.length)d=p}const m=rnd(d);
  S.mh=[...S.mh,m[0]].slice(-70);Store.save();MSG={id:m[0],t:m[2](c),k:m[3],x:m[4]}}
function msgCard(){if(!MSG)pickMsg();const nm=S.prefs.name,t=MSG.t.replace(/\{n\}/g,nm?", "+esc(nm):"");let ex="";
  if(MSG.k==="v"){const v=V[MSG.x];ex=`<div class="mv">“${v[1]}”</div><div class="mut">${v[0]} (ARA)</div>`}
  if(MSG.k==="q"){const q=Q[MSG.x];ex=`<div class="mv">“${q[0]}”</div><div class="mut">— ${q[1]} (tradução livre)</div>`}
  return`<div class="friend">${mascotHtml(MSG.id)}<div class="bub"><div class="who mut">Seu companheiro de leitura</div><div>${t}</div>${ex}</div></div>`}
