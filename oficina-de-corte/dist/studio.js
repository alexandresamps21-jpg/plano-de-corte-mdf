let frame,expanded=false;
$('explode').onclick=()=>{
 expanded=!expanded;
 $('explode').textContent=expanded?'Montar peças':'Separar peças';
 $('explode').setAttribute('aria-pressed',expanded);
 cancelAnimationFrame(frame);
 const from=spread,start=performance.now(),target=Number(expanded);
 function step(now){
 const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/520);
 spread=from+(target-from)*(.5-.5*Math.cos(t*Math.PI));draw();
 if(t<1)frame=requestAnimationFrame(step);
 }
 frame=requestAnimationFrame(step);
};
const storageKey=key+'-library';
function list(){
 const all=JSON.parse(localStorage.getItem(storageKey)||'[]');
 $('saved').replaceChildren();
 for(const [i,item] of all.entries()){
  const row=el('div'),load=el('button',item.name+' · '+item.config.w+' × '+item.config.h+' mm'),remove=el('button','Excluir');
  row.className='row';load.onclick=()=>{
    remember();p={...item.config};selected=item.selected;show=false;write();refresh();manual(true);$('library').close();$('briefStatus').textContent='Projeto aberto: '+item.name;$('ajustes').scrollIntoView();
  };
  remove.onclick=()=>{
    if(remove.textContent==='Excluir'){remove.textContent='Confirmar exclusão';return}
    try{all.splice(i,1);localStorage.setItem(storageKey,JSON.stringify(all));list()}catch{$('notice').textContent='Não foi possível excluir.'}
  };
  row.append(load,remove);$('saved').append(row);
 }
 if(!all.length)$('saved').textContent='Nenhum projeto salvo ainda.';
 return all;
}
$('projects').onclick=$('save').onclick=()=>{
 $('title').value='';$('notice').textContent='Atual: '+$('project-name').textContent;
 try{list()}catch{$('notice').textContent='Armazenamento indisponível neste navegador.'}
 $('library').showModal();
};
$('saveForm').onsubmit=e=>{
 e.preventDefault();
 if(data.err.length){$('notice').textContent='Corrija as medidas antes de salvar.';return}
 const name=$('title').value.trim();if(!name)return;
 try{
 const all=list();all.unshift({name,config:p,selected});localStorage.setItem(storageKey,JSON.stringify(all));
 $('notice').textContent='Projeto salvo.';$('title').value='';list();
 }catch{$('notice').textContent='Não foi possível salvar neste navegador.'}
};
function manual(isManual){
 $('manualTab').setAttribute('aria-pressed',isManual);$('ideaTab').setAttribute('aria-pressed',!isManual);
 document.querySelector('.editor').hidden=!isManual;$('ideia').hidden=isManual;
 document.querySelector('.panel').scrollTop=0;
}
$('manualTab').onclick=()=>manual(true);$('ideaTab').onclick=()=>manual(false);
function resetView(){zoom=1;tilt=.305;rotate(26)}
function reveal(){
 resetView();$('ajustes').scrollIntoView({block:'start'});
 if(!data.err.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){expanded=true;spread=1;$('explode').click()}
}
for(const [i,text] of ['Quero guardar louças em um armário de freijó com duas portas verde oliva.','Preciso de um lugar para meus livros em nogueira, com 70 cm de largura.','Quero expor vasos na parede em uma prateleira de 120 × 9 × 25 cm.'].entries()){
 const btn=el('button'),img=el('img');img.src='media/p'+i+'.webp';img.alt='';btn.append(img,el('span',text));btn.onclick=()=>{$('brief').value=text;parse()};$('suggestions').append(btn)
}
$('plus').onclick=()=>{zoom=Math.min(1.9,zoom+.15);draw()};$('minus').onclick=()=>{zoom=Math.max(.55,zoom-.15);draw()};
$('reset').onclick=resetView;
$('dims').onclick=()=>{dimensions=!dimensions;$('dims').setAttribute('aria-pressed',dimensions);draw()};
$('full').onclick=()=>{
 const big=document.body.classList.toggle('large');$('full').textContent=big?'×':'⛶';$('full').setAttribute('aria-label',big?'Fechar ampliação':'Ampliar visualização')
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('large'))$('full').click()});
const query=new URLSearchParams(location.search),chosen=presets.find(x=>x.id===query.get('modelo'));
if(chosen){
 const color=query.get('cor');
 openPreset({...chosen,config:{...chosen.config,front:Object.hasOwn(o.finishes,color)?color:chosen.config.front}});
 manual(true);reveal();
}
if(query.has('projetos'))$('projects').click();
if(location.search)history.replaceState(null,'',location.pathname);
// Scaled elevations of actual MDF boxes for the printable quotation.
function elevations(){
 const root=$('views');root.replaceChildren();
 if(data.err.length)return;
 for(const [label,side,interior] of [['Frente',false,false],['Interior',false,true],['Lateral',true,false]]){
  if(interior&&(!p.doors||p.type!=='armario'))continue;
  const parts=data.boxes.filter(b=>!interior||b.kind==='body');
  const size=side?data.size[2]:p.w,offset=side?-Math.min(...parts.map(b=>b.y)):0;
  const view=svg('svg',{viewBox:'0 0 '+size+' '+p.h});
  parts.sort((a,b)=>side?b.x-a.x:b.y-a.y);
  for(const b of parts)view.append(svg('rect',{x:side?b.y+offset:b.x,y:p.h-b.z-b.c,width:side?b.b:b.a,height:b.c,fill:o.finishes[b.color]?.[1]||'#222',stroke:'#222','stroke-width':Math.max(p.h,size)/500}));
  const fig=el('figure');fig.append(view,el('figcaption',label+' · '+size+' × '+p.h+' mm'));root.append(fig);
 }
}
window.addEventListener('beforeprint',elevations);
