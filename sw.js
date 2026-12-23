// Deixa o app funcionar sem internet. Ao mudar qualquer arquivo, aumente VERSAO para os aparelhos atualizarem.
const VERSAO="bibletrack-8";
const ARQUIVOS=[
 "./",
 "css/app.css",
 "manifest.webmanifest",
 "js/dados-biblia.js",
 "js/dados-mensagens.js",
 "js/estado.js",
 "js/leitura.js",
 "js/icones.js",
 "js/ovelha.js",
 "js/mascote.js",
 "js/telas.js",
 "js/main.js",
 "img/icone-preto-180.png",
 "img/icone-preto-192.png",
 "img/icone-preto-512.png",
 "img/icone-preto-android-512.png",
 "img/ovelha-cabeca.webp",
 "img/ovelha-maos-3.webp",
 "img/ovelha-corpo-1.webp",
 "img/ovelha-corpo-2.webp",
 "img/ovelha-corpo-3.webp",
 "img/orelha-esq.webp",
 "img/orelha-dir.webp"
];
addEventListener("install",e=>e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQUIVOS.map(u=>new Request(u,{cache:"reload"})))).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("bibletrack-")&&x!==VERSAO).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(VERSAO).then(async c=>(await c.match(r.mode==="navigate"?"./":r))||fetch(r)))});
