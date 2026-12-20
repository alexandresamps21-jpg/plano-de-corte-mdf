const $=id=>document.getElementById(id),o=Oficina,el=t=>document.createElement(t);
$('projects').onclick=()=>location.href='estudio.html?projetos=1';
for(const [i,item] of OficinaPresets.entries()){
 const a=el('a');a.href='estudio.html?modelo='+item.id;a.className='preset';
 a.innerHTML='<img loading="lazy" src="media/p'+i+'.webp" alt=""><span class="preset-body"><span class="preset-name">'+item.name+'</span>'+item.kind+' · '+item.caption+'</span>';
 $('presets').append(a);
}
'use strict';
let tone='verde',changed=false;
const filters={verde:'none',areia:'saturate(.48) brightness(2.25)',grafite:'grayscale(1) brightness(.84)',branco:'grayscale(.93) brightness(2.95)'};
for(const [value,filter] of Object.entries(filters)){
 const [name,hex]=o.finishes[value],chip=el('button');
 chip.className='sample';chip.title=name;chip.setAttribute('aria-label','Portas em '+name);
 chip.style.setProperty('--chip',hex);chip.setAttribute('aria-pressed',tone===value);
 chip.onclick=()=>{
   tone=value;changed=true;$('tone').textContent=name;$('tint').style.filter=filter;
   for(const c of $('chips').children)c.setAttribute('aria-pressed',c===chip);
 };
 $('chips').append(chip);
}
function detailsOpen(v){
 $('detail').hidden=!v;$('info').setAttribute('aria-expanded',v);$('info').textContent=v?'×':'+';
}
$('info').onclick=()=>detailsOpen($('detail').hidden);
$('product').onclick=()=>detailsOpen($('detail').hidden);
function editOrla(){
 detailsOpen(false);
 location.href='estudio.html?modelo=orla&cor='+tone;
}
$('hero-orla').onclick=editOrla;
$('create').onclick=()=>{if(changed)editOrla();else location.href='estudio.html'};
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded',false)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){detailsOpen(false);$('nav').onclick()}});
