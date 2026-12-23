// ===== Persistência (tudo fica neste aparelho; camada isolada para um dia trocar por banco) =====
const KEY="leitura-biblica-v1";
const Store={
  load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.read)return s}catch(e){}return{read:{},hist:[],goal:null,prefs:{theme:"auto",hide:false,filter:"all",name:""}}},
  save(){S._ts=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));return true}
    catch(e){if(!Store.avisou){Store.avisou=1;aviso("Não foi possível salvar os dados neste aparelho.")}return false}}
};
/* pede ao sistema para não apagar os dados do app quando faltar espaço */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
let S=Store.load(),tab="home",openB=null,period=30,busy=false,tmp={};
const day=d=>new Date(d).toLocaleDateString("sv");
const $=h=>h;const rs=id=>new Set(S.read[id]||[]);
function setRead(id,set){S.read[id]=[...set].sort((a,b)=>a-b)}
function log(b,c,t,m){S.hist.push({b,c,t,m,d:new Date().toISOString()})}
function lastConsec(set){let l=0;while(set.has(l+1))l++;return l}
const aviso=t=>modal(`<p class="msg">${t}</p>`,[["Entendi","",()=>dlg.close()]]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const rnd=a=>a[Math.floor(Math.random()*a.length)];
