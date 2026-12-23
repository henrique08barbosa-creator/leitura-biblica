// ===== Início: roda por último, com todas as telas já carregadas =====
if(S.mascot){delete S.mascot;Store.save()}
render();
setTimeout(()=>MSG&&tab==="home"&&Ov.falar(MSG.t),500);
/* sem zoom: o iPhone pode ignorar o viewport, então o gesto de pinça também é barrado */
for(const g of["gesturestart","gesturechange"])document.addEventListener(g,e=>e.preventDefault(),{passive:false});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
