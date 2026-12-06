'use strict';
const kblxEl=id=>document.getElementById(id);
const kblxShell=kblxEl('kblx-app-shell'),kblxSplash=kblxEl('kblx-section-splash'),kblxVisor=kblxEl('kblx-section-visor'),kblxOrb=kblxEl('kblx-card-entry'),kblxVoltar=kblxEl('kblx-visor-voltar'),kblxFrame=kblxEl('kblx-visor-frame');
const kblxRotas=Object.freeze({patch:['./ui/patch-7.html','Patch 7'],pills:['./ui/pills.html','Pills']});
const kblxTabs=[...kblxVisor.querySelectorAll('[data-kblx-rota]')];
let kblxAtual='patch';
function kblxRender(rota){
 if(!Object.hasOwn(kblxRotas,rota))return;
 kblxAtual=rota;
 const [url,nome]=kblxRotas[rota];
 kblxFrame.setAttribute('src',url);
 kblxFrame.setAttribute('title','Visor · '+nome);
 for(const tab of kblxTabs)tab.setAttribute('aria-pressed',String(tab.dataset.kblxRota===rota));
}
function kblxFase(aberto){
 kblxShell.dataset.phase=aberto?'visor':'splash';
 kblxOrb.setAttribute('aria-expanded',String(aberto));
 kblxSplash.hidden=aberto;
 kblxVisor.hidden=!aberto;
 if(aberto){kblxRender(kblxAtual);kblxEl('kblx-visor-title').focus();}
 else{kblxFrame.removeAttribute('src');kblxOrb.focus();}
}
kblxOrb.addEventListener('click',()=>kblxFase(true));
kblxVoltar.addEventListener('click',()=>kblxFase(false));
for(const tab of kblxTabs)tab.addEventListener('click',()=>kblxRender(tab.dataset.kblxRota));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!kblxVisor.hidden)kblxFase(false);});
