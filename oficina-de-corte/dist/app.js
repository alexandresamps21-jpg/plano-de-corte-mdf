'use strict';
const o=Oficina,$=id=>document.getElementById(id),fields=['type','w','h','d','t','n','doors','color','front','pull','lock','sw','sh','kerf','margin'];
const nums=new Set(['w','h','d','t','n','doors','sw','sh','kerf','margin']);
const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;return n};
const ns='http://www.w3.org/2000/svg',svg=(tag,attr)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attr))n.setAttribute(k,v);return n};
const key='oficina-de-corte-v1';
let spread=0;
let p={...o.defaults,...OficinaPresets[0].config},data,plan,show=false,angle=26,selected='',last=null;
const presets=OficinaPresets;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&typeof saved==='object'){for(const k of fields){if(typeof saved[k]===typeof p[k])p[k]=saved[k];}if(presets.some(x=>x.id===saved.preset))selected=saved.preset;}}catch{}
for(const k of ['color','front'])for(const [v,[name]] of Object.entries(o.finishes)){const op=el('option',name);op.value=v;$(k).append(op);}
const write=()=>fields.forEach(k=>$(k).value=p[k]);
function read(){
 for(const k of fields)p[k]=nums.has(k)?($(k).value.trim()===''?NaN:Number($(k).value)):$(k).value;
 if(p.type!=='armario'){p.doors=0;p.lock='nao';$('doors').value=0;$('lock').value='nao';}
 if(p.doors===0){p.lock='nao';$('lock').value='nao';}
}
function remember(){last={p:{...p},selected,show,angle};$('undo').hidden=false;}
function resetType(){remember();selected='';const type=$('type').value;
 p={...p,type,...(type==='prateleira'?{w:1200,h:90,d:300,n:0,doors:0,lock:'nao'}:type==='estante'?{w:800,h:1100,d:320,n:2,doors:0,lock:'nao'}:{w:800,h:850,d:400,n:1,doors:2,lock:'nao'})};
 write();refresh();
}
for(const k of fields)$(k).addEventListener(k==='type'?'change':'input',k==='type'?resetType:()=>{read();refresh();});
function parse(){
 const text=$('brief').value.trim();
 if(!text){$('briefStatus').textContent='Escreva uma ideia ou use os ajustes abaixo.';return;}
 const b=suggest(text,o,presets);
 if(b.error){$('briefStatus').textContent=b.error;$('briefStatus').scrollIntoView({block:'nearest'});return}
 remember();p=b.p;selected='';show=false;write();refresh();
 $('briefStatus').textContent=b.info;manual(true);reveal();
}
$('interpret').onclick=parse;$('brief').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();parse()}};
function openPreset(preset){
    remember();p={...o.defaults,...preset.config};selected=preset.id;show=false;rotate(26);write();
    $('briefStatus').textContent='Modelo '+preset.name+' carregado. Personalize o que quiser sem alterar a referência original.';
    refresh();$('ajustes').scrollIntoView({block:'start'});
}

$('undo').onclick=()=>{if(!last)return;({p,selected,show,angle}=last);last=null;$('undo').hidden=true;$('angle').value=angle;write();refresh();$('briefStatus').textContent='Configuração anterior restaurada.';};
for(const k of ['color','front'])for(const [value,[name,hex]] of Object.entries(o.finishes)){
 const chip=el('button');chip.type='button';chip.className='swatch';chip.title=name;chip.dataset.value=value;chip.style.setProperty('--chip',hex);
 chip.setAttribute('aria-label',name);chip.setAttribute('aria-pressed','false');
 chip.onclick=()=>{$(k).value=value;read();refresh();};
 $(k+'-swatches').append(chip);
}
function refresh(){
 const preset=presets.find(x=>x.id===selected);
 $('project-name').textContent=(preset?'Base '+preset.name:'Projeto livre')+' · '+(o.labels[p.type]||'');
 document.querySelectorAll('.preset').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.preset===selected)));
 for(const k of ['color','front'])$(k+'-swatches').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.value===p[k])));
 $('inside').setAttribute('aria-pressed',show);$('inside').textContent=show?'Ver portas':'Ver interior';

 document.querySelectorAll('[data-arm]').forEach(n=>n.hidden=p.type!=='armario');
 document.querySelectorAll('[data-cab]').forEach(n=>n.hidden=p.type==='prateleira');
 document.querySelectorAll('[data-door]').forEach(n=>n.hidden=p.type!=='armario'||!p.doors);
 data=o.project(p);plan=data.err.length?{sheets:[],bad:[]}:o.pack(data.parts,p);
 try{if(!data.err.length)localStorage.setItem(key,JSON.stringify({...p,preset:selected}));}catch{}
 const errors=[...data.err];if(plan.bad.length)errors.push('Não cabe na chapa: '+[...new Set(plan.bad.map(a=>a.name))].join(', ')+'. Ajuste a chapa ou as medidas.');
 $('errors').textContent=errors.join(' ');
 $('measure').textContent=data.err.length?'Corrija as medidas para atualizar o desenho.':'Medidas externas estimadas: '+data.size.join(' × ')+' mm (L × A × P). Cor de tela ilustrativa.';
 $('inside').disabled=p.type!=='armario'||!p.doors;
 $('csv').disabled=$('print').disabled=Boolean(errors.length);
 $('gltf').disabled=Boolean(data.err.length);
 $('stats').textContent=errors.length?'Corrija os dados pra exportar.':
  data.parts.reduce((a,b)=>a+b.q,0)+' peças · '+plan.sheets.length+ (plan.sheets.length===1?' chapa estimada':' chapas estimadas')+' · '+p.kerf+' mm de serra · '+p.margin+' mm de refilo por borda · sequência de cortes a confirmar.';
 $('parts').replaceChildren(...data.parts.map(a=>{const tr=el('tr');for(const val of [a.id+' · '+a.name,a.q,a.a+' × '+a.b,a.t+' mm · '+o.finishes[a.color][0],a.edge])tr.append(el('td',val));return tr;}));
 $('hardware').replaceChildren(...data.hardware.map(([name,desc])=>{const li=el('li');li.append(el('strong',name+': '),document.createTextNode(desc));return li;}));
 $('sheets').replaceChildren(...plan.sheets.map((s,i)=>sheet(s,i)));
 $('summary').textContent=errors.length?'':o.labels[p.type]+' · Caixa '+[p.w,p.h,p.d].join(' × ')+' mm (L × A × P) · '+o.finishes[p.color][0]+(p.doors?' · '+p.doors+' porta(s) em '+o.finishes[p.front][0]:'');
 draw();
}
function sheet(s,i){
 const [color,t]=s.key.split('|'),wrap=el('div');wrap.className='sheet';
 wrap.append(el('strong','Chapa '+(i+1)+' · '+o.finishes[color][0]+' · '+t+' mm'));
 const g=svg('svg',{viewBox:'0 0 '+p.sw+' '+p.sh,role:'img','aria-label':'Mapa da chapa '+(i+1)+'; largura do desenho paralela ao veio'});
 g.append(svg('rect',{x:1,y:1,width:p.sw-2,height:p.sh-2,fill:'#f2f4ee',stroke:'#505b50','stroke-width':p.sw/190}));
 for(const v of s.cuts){
  g.append(svg('rect',{x:v.x,y:v.y,width:v.w,height:v.h,fill:o.finishes[color][1],stroke:'#495648','stroke-width':p.sw/380}));
  const t=svg('text',{x:v.x+v.w/2,y:v.y+v.h/2,fill:['verde','grafite','nogueira'].includes(color)?'#fff':'#18251e','text-anchor':'middle','dominant-baseline':'central','font-size':Math.min(p.sw/25,v.h*.63,v.w*.20)});
  t.textContent=v.serial;g.append(t);
 }
 wrap.append(g,el('small','Veio paralelo ao lado de '+p.sw+' mm.'));return wrap;
}
const ctx=$('model').getContext('2d');
function draw(){
 const c=$('model'),W=c.width,H=c.height,faces=[],a=angle*Math.PI/180;
 ctx.clearRect(0,0,W,H);
 if(!data||!data.boxes.length)return;
 const cos=Math.cos(a),sin=Math.sin(a),up=Math.sin(tilt),flat=Math.cos(tilt);
 const points=[
  [0,1,2,3],[1,5,6,2],[5,4,7,6],[4,0,3,7],[3,2,6,7],[4,5,1,0]
 ];
 const solids=[];for(const b of data.boxes){
  if(show&&b.kind!=='body')continue;
  let {x,y,z,a:w,b:d,c:h}=b;
  const gap=Math.min(p.w,p.h+180)*spread*.24;
  if(b.kind!=='body')y-=gap*1.55;
  else if(d===6)y+=gap;
  else if(w===p.t)x+=x===0?-gap:gap;
  else if(h===p.t)z+=gap*((z+h/2)/p.h-.5)*2;
  else if(p.type==='prateleira')y-=gap;
  const solid={lo:[x,y,z],hi:[x+w,y+d,z+h],faces:[]};solids.push(solid);
  const v=[[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h],[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]].map(([x,y,z])=>{const d=x*sin+y*cos;return [x*cos-y*sin,-d*up-z*flat,-d*flat+z*up];});
  points.forEach((ids,i)=>{const pp=ids.map(j=>v[j]),[u,vv,ww]=pp;
   if((vv[0]-u[0])*(ww[1]-u[1])-(vv[1]-u[1])*(ww[0]-u[0])<-.0001){
    solid.faces.push({pp,back:d===6,side:i,vertical:h>w&&h>d||b.kind==="door",depth:pp.reduce((s,k)=>s+k[2],0)/4,c:b.color,shade:[.93,.76,.66,.84,1.12,.7][i]});
   }
  });
 }
 // Order disjoint solids by their separating planes along the line of sight.
 const eye=[-sin,-cos,up],seen=new Set();
 function visit(b){
   if(seen.has(b))return;
   seen.add(b);
   for(const other of solids){
    if(seen.has(other))continue;
    let behind=false,front=false;
    eye.forEach((dir,i)=>{
      if(Math.abs(dir)<1e-6)return;
      const a=dir>0?other:b,z=dir>0?b:other;
      if(a.hi[i]<=z.lo[i])behind=true;
      if(z.hi[i]<=a.lo[i])front=true;
    });
    if(behind&&!front)visit(other);
   }
   faces.push(...b.faces);
 }
 solids.forEach(visit);
 const v=faces.flatMap(a=>a.pp),X=v.map(a=>a[0]),Y=v.map(a=>a[1]);
 const x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),scale=zoom*Math.min(W*.72/(x1-x0),H*.72/(y1-y0));
 renderScene(ctx,faces,{W,H,x0,x1,y0,y1,scale,up,flat,cos,sin});
}
$('inside').onclick=()=>{show=!show;$('inside').setAttribute('aria-pressed',show);$('inside').textContent=show?'Ver portas':'Ver interior';draw();};
const rotate=v=>{angle=((Number(v)+180)%360+360)%360-180;$('angle').value=angle;draw();};
$('frontView').onclick=()=>{tilt=0;rotate(0)};$('angle').oninput=e=>rotate(e.target.value);
let drag=null;const c=$('model');c.onpointerdown=e=>{drag=[e.clientX,angle,e.clientY,tilt];c.setPointerCapture(e.pointerId);};
c.onpointermove=e=>{if(drag){tilt=Math.max(0,Math.min(1.4,drag[3]+(e.clientY-drag[2])*.006));rotate(drag[1]+(e.clientX-drag[0])*.5);}};
c.onpointerup=c.onpointercancel=()=>{drag=null;};
c.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(angle+(e.key==='ArrowRight'?8:-8));}};
$('print').onclick=()=>{if(!$('print').disabled)window.print();};
$('csv').onclick=()=>{
 if($('csv').disabled)return;
 const rows=[['Uso: cotação; confirmar parâmetros antes de fabricar'],['Modelo',o.labels[p.type]],['Chapa mm',p.sw,p.sh,'Serra mm',p.kerf,'Refilo por borda mm',p.margin],['ID','Peça','Quantidade','A mm','B mm','MDF mm','Acabamento','Fita','Veio em A'],...data.parts.map(a=>[a.id,a.name,a.q,a.a,a.b,a.t,o.finishes[a.color][0],a.edge,a.grain?'Sim':'Livre'])];
 const blob=new Blob(['\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
 const url=URL.createObjectURL(blob),link=el('a');link.download='Oficina-de-Corte-pecas.csv';link.href=url;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
write();refresh();

$('gltf').onclick=()=>{
 if($('gltf').disabled)return;
 const g=o.model3d(data.boxes);
 const blob=new Blob([JSON.stringify(g)],{type:'model/gltf+json'});
 const url=URL.createObjectURL(blob),link=el('a');link.download='Oficina-de-Corte.gltf';link.href=url;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
