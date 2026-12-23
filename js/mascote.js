// ===== Mascote na tela e escolha das mensagens (a animação fica em ovelha.js) =====
var POSE=0;
const hdr=(t,sb)=>`<div class="ph"><div><h1>${t}</h1><p class="sub">${sb}</p></div>${mascotHtml()}</div>`;
const mascotHtml=()=>`<div class="sheep" aria-hidden="true">${Ov.svg(POSE)}</div>`;
let MSG=null;
function ctxNow(){const p=prog(),m=marcas(),l=m.length?Math.max(...m.map(h=>+new Date(h.d))):null;return{r:p.r,t:stats().today,d:p.done,away:l?Math.floor((Date.now()-l)/864e5):null}}
function pickMsg(){const c=ctxNow();S.mh=S.mh||[];const ok=MB.filter(m=>m[1]===0||m[1](c)),typ=id=>(MB.find(m=>m[0]===id)||[])[3],lastT=typ(S.mh[S.mh.length-1]);
  let p=ok.filter(m=>!S.mh.includes(m[0]));if(!p.length)p=ok.filter(m=>m[0]!==S.mh[S.mh.length-1]);
  /* mais frases amigáveis; versículo só uma vez ou outra (cerca de 1 em 3); mensagens do momento (hora, dia, leitura) têm prioridade */
  const cc=p.filter(m=>m[1]!==0);let d;if(cc.length&&Math.random()<.45)d=cc;else{const wv=Math.random()<.34;d=p.filter(m=>(m[3]==="v")===wv);if(!d.length)d=p}const m=rnd(d);
  S.mh=[...S.mh,m[0]].slice(-70);Store.save();MSG={id:m[0],t:m[2](c),k:m[3],x:m[4]}}
function msgCard(){if(!MSG)pickMsg();const nm=S.prefs.name,t=MSG.t.replace(/\{n\}/g,nm?", "+esc(nm):"");let ex="";
  if(MSG.k==="v"){const v=V[MSG.x];ex=`<div class="mv">“${v[1]}”</div><div class="mut">${v[0]} (ARA)</div>`}
  if(MSG.k==="q"){const q=Q[MSG.x];ex=`<div class="mv">“${q[0]}”</div><div class="mut">— ${q[1]} (tradução livre)</div>`}
  return`<div class="friend">${mascotHtml()}<div class="bub"><div class="who mut">Seu companheiro de leitura</div><div>${t}</div>${ex}</div></div>`}
