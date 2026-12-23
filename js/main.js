// ===== Início: roda por último, com todas as telas já carregadas =====
if(S.mascot){delete S.mascot;Store.save()}
render();
setTimeout(()=>MSG&&tab==="home"&&Ov.falar(MSG.t),500);
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
