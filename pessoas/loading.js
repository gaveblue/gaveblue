/* Shared top progress bar, aligned with WeFrotas. */
(()=>{"use strict";
let count=0,timer=0,finishTimer=0,started=0;
const bar=document.createElement("div");bar.id="pessoas-top-progress";bar.setAttribute("role","status");bar.setAttribute("aria-label","Carregando");bar.hidden=true;bar.innerHTML="<span aria-hidden='true'></span>";document.body.append(bar);
function show(){if(!count)return;started=performance.now();bar.hidden=false;document.documentElement.classList.add("pessoas-loading");}
window.beginPessoasLoading=()=>{count++;clearTimeout(finishTimer);if(count===1&&bar.hidden){clearTimeout(timer);timer=setTimeout(show,90);}let done=false;return()=>{if(done)return;done=true;count=Math.max(0,count-1);if(count)return;clearTimeout(timer);if(!bar.hidden)finishTimer=setTimeout(()=>{if(count)return;bar.hidden=true;document.documentElement.classList.remove("pessoas-loading");},Math.max(0,260-(performance.now()-started)));};};
window.withPessoasLoading=async fn=>{const end=window.beginPessoasLoading();try{return await fn();}finally{end();}};
})();
