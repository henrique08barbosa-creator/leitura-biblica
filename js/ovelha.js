// ===== Ovelhinha: camadas (corpo, cabeça, orelhas) + olhos e boca redesenhados para se mexer =====
/* Cada parte segue um alvo como uma mola. Os gestos só mudam os alvos, de vez em quando;
   entre um gesto e outro ela apenas respira. Unidades: desenho de 500 x 508. */
const Ov=(()=>{
  const PARADA={incl:0,cx:0,cy:0,oe:0,od:0,px:0,py:0,palp:0,riso:0,ab:0,lg:0,bt:0,pulo:0};
  // [rigidez, amortecimento]: cabeça lenta, olhos rápidos, orelhas soltas
  const MOLA={incl:[55,11],cx:[55,11],cy:[70,12],oe:[170,9],od:[170,9],px:[260,28],py:[260,28],palp:[900,56],riso:[180,24],ab:[380,27],lg:[240,24],bt:[150,16],pulo:[190,15]};
  const v={...PARADA},vel={},alvo={...PARADA};for(const k in v)vel[k]=0;
  const calmo=matchMedia("(prefers-reduced-motion: reduce)");
  let el=null,raf=0,ant=0,vez=0,ultimo="",tPisca=0,tGesto=0,ocupada=false;
  const ac=(a,b)=>a+Math.random()*(b-a),espera=ms=>new Promise(r=>setTimeout(r,ms));
  const n=x=>x.toFixed(2);

  // boca, medida sobre o desenho original
  const B={
    fora:[[316,155],[334,151],[347,148.6],[360,148],[371,149],[382,152.5],[395,161.5],[402,172.5],[404.3,184],[402.3,195.5],[396,207.5],[384,219],[366,228],[350,232.3],[334,235],[316,236]],
    labio:[[316,154],[334,153],[360,150],[380,154],[394,164],[401,177],[396,191],[384,206],[366,217],[345,224],[316,227]],
    luz:[[347,151.3],[361,151],[377,154],[391,163],[399,174]],
    dentro:[[318,180],[330,174.5],[336,169.5],[345,164.3],[360,161.6],[372,163.5],[381,168.5],[386,176],[386.3,184],[383,193],[376,201.5],[365,208.8],[350,214.3],[338,217],[318,219]],
    brancoc:[[337,186],[338.5,176],[346,171.2],[357,168.6],[368,168.8],[378,171]],
    brancob:[[337.3,194],[377,188],[375,197],[368.5,203],[366,214],[337.3,224]],
    cima:[[318,188.5],[332,186],[345,183.8],[357,180.5],[368,176],[381,168.5],[394,163]],
    baixo:[[394,192],[380,192.6],[366,194.5],[352,197.3],[340,200.3],[330,202.7],[318,205]]};
  const curva=p=>{let d=`M${n(p[0][0])} ${n(p[0][1])}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
    d+=`C${n(b[0]+(c[0]-a[0])/6)} ${n(b[1]+(c[1]-a[1])/6)} ${n(c[0]-(e[0]-b[0])/6)} ${n(c[1]-(e[1]-b[1])/6)} ${n(c[0])} ${n(c[1])}`}return d};

  function svg(pose){const t=-(performance.now()%5200)|0;
    return`<svg class="ov" viewBox="0 0 500 508" style="--t:${t}ms"><defs><clipPath id="ovE"><circle cx="216.8" cy="113.6" r="26.4"/></clipPath><clipPath id="ovD"><circle cx="274.6" cy="120.7" r="26.8"/></clipPath><clipPath id="ovB"><path data-o="corte"/></clipPath></defs>
<g data-o="tudo"><g class="ov-corpo"><image href="img/ovelha-corpo-${pose+1}.webp" width="500" height="508.3" preserveAspectRatio="none"/></g>
<g class="ov-cab"><g data-o="cab"><path d="M185 70 176 96 160 119 186 132ZM320 80h14.5v38H320Z" fill="#2b2b2b"/>
<g data-o="boca" stroke-linejoin="round" stroke-linecap="round"><path data-o="fora" fill="#212121"/><path data-o="labio" fill="#363636"/><path data-o="luz" fill="none" stroke="#646464" stroke-width="2"/><path data-o="borda" fill="none" stroke="#050505" stroke-width="3.8"/>
<g clip-path="url(#ovB)"><path data-o="dentes" fill="#cfcfcf"/><path data-o="brancoc" fill="#fff"/><path data-o="brancob" fill="#fff"/><path data-o="vao" fill="#212121" stroke="#050505" stroke-width="2.4"/></g><path data-o="dentro" fill="none" stroke="#050505" stroke-width="3.6"/></g>
<image href="img/ovelha-cabeca.webp" width="500" height="508.3" preserveAspectRatio="none"/>
<g data-o="oe"><image href="img/orelha-esq.webp" x="0" y="52.4" width="179.3" height="69.5" preserveAspectRatio="none"/></g>
<g data-o="od"><image href="img/orelha-dir.webp" x="332.1" y="88.2" width="167.9" height="90.2" preserveAspectRatio="none"/></g>
<g><circle cx="216.8" cy="113.6" r="27.6" fill="#050505"/><circle cx="274.6" cy="120.7" r="28" fill="#050505"/>
<g clip-path="url(#ovE)"><circle cx="216.8" cy="113.6" r="27" fill="#cfcfcf"/><circle cx="218" cy="108.5" r="27" fill="#fff"/><g data-o="pe"><circle cx="221.4" cy="115.4" r="13.3"/><circle cx="227.5" cy="110.5" r="4.6" fill="#fff"/></g><path data-o="le" fill="#363636" stroke="#050505" stroke-width="3"/><path data-o="re" fill="#363636" stroke="#050505" stroke-width="3"/></g>
<g clip-path="url(#ovD)"><circle cx="274.6" cy="120.7" r="27" fill="#cfcfcf"/><circle cx="275.8" cy="115.5" r="27" fill="#fff"/><g data-o="pd"><circle cx="271" cy="121.4" r="13.3"/><circle cx="277.2" cy="116.5" r="4.6" fill="#fff"/></g><path data-o="ld" fill="#363636" stroke="#050505" stroke-width="3"/><path data-o="rd" fill="#363636" stroke="#050505" stroke-width="3"/></g></g>
</g></g>${pose===2?`<g class="ov-corpo"><image href="img/ovelha-maos-3.webp" width="500" height="508.3" preserveAspectRatio="none"/></g>`:""}</g></svg>`}

  function pinta(){if(!el)return;const s=(k,a,b)=>el[k].setAttribute(a,b);
    s("tudo","transform",`translate(0 508) scale(${(1-v.pulo/1400).toFixed(4)} ${(1+v.pulo/508).toFixed(4)}) translate(0 -508)`);
    s("cab","transform",`translate(${n(v.cx)} ${n(v.cy)}) rotate(${n(v.incl)} 230 255)`);
    s("oe","transform",`rotate(${n(v.oe)} 172.5 92.3)`);s("od","transform",`rotate(${n(v.od)} 334.7 114.6)`);
    s("pe","transform",`translate(${n(v.px)} ${n(v.py)})`);s("pd","transform",`translate(${n(v.px)} ${n(v.py)})`);
    const p=Math.max(0,Math.min(1,v.palp)),q=Math.max(0,Math.min(1,v.riso));
    for(const[a,b,x,y]of[["le","re",216.8,113.6],["ld","rd",274.6,120.7]]){
      const c=y-32+38*p,d=y+33-10*q*(1-p)-27*p;
      s(a,"d",`M${x-34} ${y-40}H${x+34}V${n(c)}Q${x} ${n(c+15*p)} ${x-34} ${n(c)}Z`);
      s(b,"d",`M${x-34} ${y+40}H${x+34}V${n(d)}Q${x} ${n(d-19*q*(1-p)+15*p)} ${x-34} ${n(d)}Z`)}
    /* a boca dela é a torta, no lado do rosto: "ab" abre e fecha, "lg" estica, "bt" sobe o canto */
    /* peso: dentes de cima sobem, os de baixo descem; o contorno acompanha aos poucos, para continuar redondo */
    const suave=y=>{const t=Math.max(0,Math.min(1,(y-150)/72));return-.35+1.35*t*t*(3-2*t)};
    const m=(x,y,w)=>[330+(x-330)*(1+v.lg),y+Math.max(-12,v.ab)*(w??suave(y))*(.55+.45*(x-330)/75)];
    const f=(pts,fim,w)=>curva(pts.map(p=>m(p[0],p[1],w)))+(fim||""),dentro=f(B.dentro,"Z");
    s("boca","transform",`rotate(${n(v.bt)} 330 195)`);
    s("fora","d",f(B.fora,"Z"));s("borda","d",f(B.fora));s("labio","d",f(B.labio,"Z"));s("luz","d",f(B.luz));
    s("corte","d",dentro);s("dentes","d",dentro);s("dentro","d",dentro);
    s("brancoc","d",f(B.brancoc,"",-.35)+"V260H337Z");s("brancob","d",f(B.brancob,"Z",1));
    s("vao","d",f(B.cima,"",-.35)+f(B.baixo,"",1).replace("M","L")+"Z")}

  function passo(t){raf=0;const dt=Math.min(.032,(t-ant)/1000||.016);ant=t;let vivo=false;
    for(let i=0;i<2;i++)for(const k in v){const[r,a]=MOLA[k],d=alvo[k]-v[k];vel[k]+=(d*r-vel[k]*a)*dt/2;v[k]+=vel[k]*dt/2;
      if(Math.abs(d)>.01||Math.abs(vel[k])>.05)vivo=true;else{v[k]=alvo[k];vel[k]=0}}
    pinta();if(vivo&&el)raf=requestAnimationFrame(passo)}
  function vai(o){if(calmo.matches)return;Object.assign(alvo,o);if(!raf&&el){ant=performance.now();raf=requestAnimationFrame(passo)}}
  const descansa=()=>vai({...PARADA});

  async function pisca(){vai({palp:1});await espera(95);vai({palp:0});if(Math.random()<.18){await espera(170);vai({palp:1});await espera(90);vai({palp:0})}}
  const G={
    async olhar(){const d=Math.random()<.5?-1:1;vai({px:d*8,py:ac(-2,3)});await espera(180);vai({incl:d*2.2,cx:d*4});await espera(ac(900,1500));if(Math.random()<.5){vai({px:-d*7});await espera(ac(500,900))}},
    async curiosa(){const d=Math.random()<.5?-1:1;vai({incl:d*5.5,cy:-2,px:-d*3,py:-3,oe:d*5,od:d*5,ab:-8,lg:-.1});await espera(ac(1100,1700))},
    async orelha(){const k=Math.random()<.5?"oe":"od",s=k==="oe"?1:-1;vai({[k]:s*13});await espera(130);vai({[k]:s*-5});await espera(120);vai({[k]:s*8});await espera(130)},
    async mastigar(){const c=3+Math.floor(Math.random()*2);for(let i=0;i<c;i++){vai({ab:5,bt:3,lg:-.04,cy:1});await espera(210);vai({ab:-10,bt:-3,lg:.05,cy:0});await espera(230)}},
    async sorrir(){vai({ab:5,lg:.1,bt:-7,riso:.8,incl:ac(-2.5,2.5),oe:4,od:-4});await espera(ac(1200,1700))},
    async bocejar(){vai({ab:8,lg:-.06,cy:-3,palp:.45});await espera(350);vai({ab:27,lg:-.08,cy:-7,incl:-3,palp:.95,oe:-7,od:7});await espera(1050);vai({ab:-8,lg:0,cy:0,incl:0,palp:.35});await espera(380)}
  };
  const R={
    async falar(ms){const fim=performance.now()+ms;while(performance.now()<fim){vai({ab:ac(2,15),lg:ac(-.09,.07),bt:ac(-3,2),incl:ac(-1.6,1.6),cy:ac(-1.5,1)});await espera(ac(95,150));vai({ab:ac(-10,-5)});await espera(ac(75,130))}vai({ab:3,lg:.07,bt:-5,riso:.5,incl:0,cy:0});await espera(750)},
    async comemorar(){vai({pulo:26,ab:17,lg:.1,bt:-7,riso:.8,oe:14,od:-14,cy:-3});await espera(210);vai({pulo:0,oe:-5,od:5});await espera(240);vai({pulo:12,oe:7,od:-7});await espera(170);vai({pulo:0,oe:0,od:0,cy:0});await espera(850)},
    async rir(){vai({ab:14,lg:.08,bt:-6,riso:1,incl:-3});for(let i=0;i<4;i++){vai({cy:-4,ab:16});await espera(115);vai({cy:1,ab:4});await espera(115)}vai({ab:2});await espera(350)}
  };
  /* cada gesto ganha uma vez; se outro começar no meio, o anterior não mexe mais no descanso */
  async function faz(f,...a){if(calmo.matches||!el)return;const m=++vez;ocupada=true;Object.assign(alvo,PARADA);await f(...a);if(m!==vez)return;descansa();ocupada=false;agenda()}
  function agenda(){clearTimeout(tGesto);tGesto=setTimeout(()=>{if(ocupada)return;if(document.hidden||!el)return agenda();
      const op=["olhar","olhar","curiosa","orelha","orelha","mastigar","sorrir",...(Math.random()<.3?["bocejar"]:[])].filter(k=>k!==ultimo);ultimo=op[Math.floor(Math.random()*op.length)];faz(G[ultimo])},ac(5000,11000))}
  function pisque(){clearTimeout(tPisca);tPisca=setTimeout(()=>{if(!document.hidden&&el&&alvo.palp===0)pisca();pisque()},ac(2400,6200))}

  /* chamada depois de cada render(): liga a animação ao desenho que está na tela */
  function monta(){const s=document.querySelector(".ov");if(!s){el=null;return}
    el={};s.querySelectorAll("[data-o]").forEach(x=>el[x.dataset.o]=x);s.parentNode.onclick=()=>faz(rnd([R.rir,R.comemorar,G.curiosa]));pinta();
    if(!tPisca&&!calmo.matches){pisque();agenda()}if(!raf&&!calmo.matches){ant=performance.now();raf=requestAnimationFrame(passo)}}
  return{svg,monta,gesto:k=>faz(G[k]||R[k]),falar:t=>faz(R.falar,Math.min(2600,700+t.length*22)),comemorar:()=>faz(R.comemorar)}
})();
