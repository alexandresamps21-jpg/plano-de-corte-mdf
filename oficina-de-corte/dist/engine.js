/* Evolução do protótipo plano-de-corte-mdf, Alexandre Neves, MIT. */
(function(root){
'use strict';
const finishes={freijo:['Freijó','#bd8b58','madeira'],areia:['Areia','#d8c8ad','liso'],branco:['Branco','#eeeae1','liso'],grafite:['Grafite','#4a5058','liso'],nogueira:['Nogueira','#845a44','madeira'],verde:['Verde oliva','#6c785b','liso']};
const defaults={type:'armario',w:800,h:850,d:400,t:18,n:1,doors:2,color:'freijo',front:'areia',pull:'barra',lock:'nao',sw:2750,sh:1850,kerf:3,margin:10,title:'Armário baixo'};
const labels={armario:'Armário',estante:'Estante / nichos',prateleira:'Prateleira caixa'};
function fromText(s,start=defaults){
 const p={...start};const t=s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const dimensions=t.match(/(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?\b/i);
 const mm=(v,u='cm')=>Math.round(Number(v.replace(',','.'))*({mm:1,cm:10,m:1000}[u]??10));
 let recognized=[];
 if(/\b(armario|balcao|gabinete)\b/.test(t)){p.type='armario';recognized.push('armário');}
 else if(/\b(estante|nicho|nichos)\b/.test(t)){p.type='estante';p.doors=0;p.lock='nao';recognized.push('estante');}
 else if(/^\s*(?:uma\s+)?prateleira\b|prateleira (flutuante|suspensa|caixa)/.test(t)){p.type='prateleira';p.h=90;p.doors=0;recognized.push('prateleira caixa');}
 if(dimensions){const u=dimensions[6]||dimensions[4]||dimensions[2]||'cm';['w','h','d'].forEach((k,i)=>p[k]=mm(dimensions[1+i*2],dimensions[2+i*2]||u));recognized.push('largura × altura × profundidade');}
 else for(const [k,name] of [['w','largura'],['h','altura'],['d','profundidade']]){
  const a=t.match(new RegExp('(\\d+(?:[.,]\\d+)?)\\s*(mm|cm|m)?\\s*(?:de\\s+)?'+name+'\\b'))||t.match(new RegExp(name+'\\s*(?:de|:|=)?\\s*(\\d+(?:[.,]\\d+)?)\\s*(mm|cm|m)?\\b'));
  if(a){p[k]=mm(a[1],a[2]);recognized.push(name);}
 }
 const nums={zero:0,sem:0,uma:1,um:1,duas:2,dois:2,tres:3,quatro:4,cinco:5,seis:6};
 for(const [re,k] of [[/\b(sem|uma|duas|[012])\s+porta[s]?\b/,'doors'],[/\b(sem|uma|duas|tres|quatro|cinco|seis|[0-6])\s+prateleiras?\b/,'n']]){const a=t.match(re);if(a){p[k]=nums[a[1]]??Number(a[1]);recognized.push(k==='n'?'prateleiras internas':'portas');}}
 if(/sem fechadura/.test(t))p.lock='nao';else if(/fechadura/.test(t)){p.lock='sim';recognized.push('fechadura');}
 if(/puxador (?:tipo )?pot[aã]o|puxador botao/.test(t)){p.pull='botao';recognized.push('puxador botão');}
 for(const [key,[name]] of Object.entries(finishes)){
   const normal=name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const base=normal.split(' ')[0].replace(/[ao]$/,'[ao]');
   if(new RegExp('(?:portas?|frentes?)\\s+(?:em\\s+|cor\\s+)?'+base).test(t)){p.front=key;recognized.push('acabamento das portas');}
   else if(new RegExp('\\b'+base+'\\b').test(t)){p.color=key;recognized.push('acabamento da caixa');}
 }
 if(p.type==='prateleira'||p.type==='estante'){p.doors=0;p.lock='nao';}
 p.title=labels[p.type];return {p,recognized:[...new Set(recognized)],unsupported:/\b(gaveta[s]?|porta[s]? de correr|curv[ao]s?|movel em l|closet em l|chanfro|vidro)\b/i.test(t)};
}
function project(p){
 const err=[];const range=(k,min,max,label)=>{if(!Number.isInteger(p[k])||p[k]<min||p[k]>max)err.push(label+' deve ficar entre '+min+' e '+max+'.')};
 range('w',240,2500,'Largura (mm)');range('d',140,850,'Profundidade (mm)');
 range('h',p.type==='prateleira'?50:300,p.type==='prateleira'?250:2200,'Altura (mm)');
 range('sw',100,3200,'Largura da chapa (mm)');range('sh',100,3200,'Altura da chapa (mm)');
 range('margin',0,50,'Refilo (mm)');range('kerf',1,10,'Serra (mm)');
 if(![15,18,25].includes(p.t))err.push('Selecione espessura válida.');
 if(!finishes[p.color]||!finishes[p.front]||!labels[p.type])err.push('Tipo ou acabamento inválido.');
 if(p.type!=='prateleira'){range('n',0,6,'Prateleiras');range('doors',0,2,'Portas');}
 const {w,h,d,t}=p;
 if(p.type==='prateleira'&&h<=2*t)err.push('Altura da prateleira deve superar duas espessuras de MDF.');
 if(p.type!=='prateleira'&&(h-2*t-p.n*t)/(p.n+1)<60)err.push('Reduza o número de prateleiras ou aumente a altura: deixe ao menos 60 mm livres por vão.');
 if(p.type!=='prateleira'&&p.lock==='sim'&&p.doors===0)err.push('A fechadura precisa de ao menos uma porta.');
 if(p.sw<=2*p.margin||p.sh<=2*p.margin)err.push('O refilo deixa a chapa sem área útil.');
 if(err.length)return {err,parts:[],boxes:[],hardware:[]};
 const parts=[],boxes=[],hardware=[];let backs=0;
 const add=(name,a,b,q,edge,color=p.color,th=t,grain=finishes[color][2]==='madeira')=>parts.push({id:'P'+(parts.length+1),name,a,b,q,edge,color,t:th,grain});
 const box=(x,y,z,a,b,c,color=p.color,kind='body')=>boxes.push({x,y,z,a,b,c,color,kind});
 if(p.type==='prateleira'){
  // Mantém a geometria do motor publicado: faces integrais, frente e lados internos, fundo aberto.
  add('Tampo e base',w,d,2,'1 lado A + 2 lados B');add('Travessa frontal',w,h-2*t,1,'Nenhuma');add('Laterais internas',d-t,h-2*t,2,'Nenhuma');
  box(0,0,0,w,d,t);box(0,0,h-t,w,d,t);box(0,0,t,w,t,h-2*t);box(0,t,t,t,d-t,h-2*t);box(w-t,t,t,t,d-t,h-2*t);
  hardware.push(['Suporte interno e reforços','A dimensionar pelo instalador para carga, vão, parede e ancoragem. Não está incluído no plano de corte.']);
 }else{
  add('Laterais',h,d,2,'1 lado A');add('Tampo e base',w-2*t,d,2,'1 lado A');
  box(0,0,0,t,d,h);box(w-t,0,0,t,d,h);box(t,0,0,w-2*t,d,t);box(t,0,h-t,w-2*t,d,t);
  add('Fundo sobreposto (verso)',h,w,1,'Nenhuma','branco',6,false);box(0,d,0,w,6,h,'branco');
  if(p.n){add('Prateleiras internas',w-2*t,d-12,p.n,'1 lado A');
   const gap=(h-2*t-p.n*t)/(p.n+1);for(let i=0;i<p.n;i++)box(t,12,t+gap*(i+1)+i*t,w-2*t,d-12,t);
   hardware.push(['Apoios de prateleira',4*p.n+' como referência; confirmar pinos, furação e carga.']);}
  if(p.doors){
    const dh=h-4, dw=(w-4-(p.doors-1)*2)/p.doors;
    add('Portas sobrepostas',dh,dw,p.doors,'4 bordas',p.front);
    for(let i=0;i<p.doors;i++){
     const x=2+i*(dw+2);box(x,-t,2,dw,t,dh,p.front,'door');
     const px=p.doors===1||i===0?x+dw-45:x+33;
     if(p.pull!=='nenhum')box(px,-t-15,h*.59,12,15,p.pull==='barra'?100:24,'__hardware','fitting');
     if(p.lock==='sim'&&i===0)box(px,-t-4,h*.5,16,4,16,'__hardware','fitting');
    }
    hardware.push(['Dobradiças de caneco para sobreposição',p.doors+' porta(s). Quantidade, ângulo, calço e gabarito a confirmar com fabricante conforme peso e altura.']);
    if(p.pull!=='nenhum')hardware.push(['Puxador '+(p.pull==='barra'?'barra':'botão'),p.doors+' un.; confirmar entre-furos e posição.']);
    if(p.lock==='sim')hardware.push(['Fechadura de sobrepor',p.doors===2?'1 un.; confirmar fecho da segunda folha e interferências.':'1 un.; confirmar lingueta, posição e compatibilidade com a porta.']);
  }
  hardware.push(['Fixação e montagem','União da caixa e fundo a cotar. Confirmar nivelamento e dispositivo antitombamento; não usar suspenso sem projeto.']);
  backs=6;
 }
 return {err,parts,boxes,hardware,size:[w,h,d+backs+(p.type!=='prateleira'&&p.doors?(t+(p.pull!=='nenhum'?15:p.lock==='sim'?4:0)):0)]};
}
function pack(parts,p){
 const groups=new Map();const bad=[];
 for(const item of parts){
  const key=item.color+'|'+item.t;
  if(!groups.has(key))groups.set(key,[]);
  const arr=groups.get(key);
  for(let i=1;i<=item.q;i++)arr.push({...item,serial:item.id+'.'+i});
 }
 const sheets=[];
 for(const [key,group] of groups){
  const local=[];
  group.sort((a,b)=>Math.max(b.a,b.b)-Math.max(a.a,a.b)||b.a*b.b-a.a*a.b||a.id.localeCompare(b.id));
  const u=p.sw-2*p.margin,v=p.sh-2*p.margin;
  for(const item of group){
   let best;const orientations=[[item.a,item.b,false],...(!item.grain&&item.a!==item.b?[[item.b,item.a,true]]:[])];
   function scan(index,free){for(let j=0;j<free.length;j++)for(const [w,h,turned] of orientations){const s=free[j];if(w<=s.w&&h<=s.h){
    const score=s.w*s.h-w*h;
    if(!best||score<best.score)best={index,j,w,h,turned,score};
   }}}
   local.forEach((s,i)=>scan(i,s.free));
   if(!best){const free=[{x:p.margin,y:p.margin,w:u,h:v}];scan(local.length,free);if(!best){bad.push(item);continue;}local.push({key,free,cuts:[]});}
   const {index,j,w,h,turned}=best,s=local[index],f=s.free.splice(j,1)[0];
   s.cuts.push({...item,x:f.x,y:f.y,w,h,turned});
   const right=f.w-w-p.kerf,below=f.h-h-p.kerf;
   if(right>0)s.free.push({x:f.x+w+p.kerf,y:f.y,w:right,h});
   if(below>0)s.free.push({x:f.x,y:f.y+h+p.kerf,w:f.w,h:below});
  }
  sheets.push(...local);
 }
 return {sheets,bad};
}

function model3d(boxes){
 // Um cubo unitário por material, instanciado com as medidas reais em metros.
 const verts=[],norm=[],indices=[];
 const faces=[
  [[0,0,0],[0,1,0],[1,1,0],[1,0,0],[0,0,-1]],
  [[1,0,1],[1,1,1],[0,1,1],[0,0,1],[0,0,1]],
  [[0,0,1],[0,1,1],[0,1,0],[0,0,0],[-1,0,0]],
  [[1,0,0],[1,1,0],[1,1,1],[1,0,1],[1,0,0]],
  [[0,0,1],[0,0,0],[1,0,0],[1,0,1],[0,-1,0]],
  [[0,1,0],[0,1,1],[1,1,1],[1,1,0],[0,1,0]]
 ];
 for(const [a,b,c,d,n] of faces){const start=verts.length/3;verts.push(...a,...b,...c,...d);norm.push(...n,...n,...n,...n);indices.push(start,start+1,start+2,start,start+2,start+3);}
 const bytes=new Uint8Array(verts.length*4+norm.length*4+indices.length*2),view=new DataView(bytes.buffer);
 verts.forEach((v,i)=>view.setFloat32(i*4,v,true));norm.forEach((v,i)=>view.setFloat32((verts.length+i)*4,v,true));
 indices.forEach((v,i)=>view.setUint16((verts.length+norm.length)*4+i*2,v,true));
 const colors=[...new Set(boxes.map(b=>b.color))];
 const mats=colors.map(k=>{const hex=k==='__hardware'?'#384238':finishes[k][1];const rgb=hex.slice(1).match(/../g).map(c=>Math.pow(parseInt(c,16)/255,2.2));return {name:k==='__hardware'?'Ferragens':finishes[k][0],pbrMetallicRoughness:{baseColorFactor:[...rgb,1],metallicFactor:k==='__hardware'?.45:0,roughnessFactor:.73}};});
 const nodes=boxes.map((b,i)=>({name:(b.kind==='door'?'Porta':b.kind==='fitting'?'Ferragem':'MDF')+' '+(i+1),mesh:colors.indexOf(b.color),translation:[b.x/1000,b.z/1000,b.y/1000],scale:[b.a/1000,b.c/1000,b.b/1000]}));
 return {asset:{version:'2.0',generator:'Oficina de Corte'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes:colors.map((_,i)=>({primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,material:i}]})),materials:mats,buffers:[{byteLength:bytes.length,uri:'data:application/octet-stream;base64,'+btoa(String.fromCharCode(...bytes))}],bufferViews:[{buffer:0,byteLength:verts.length*4,target:34962},{buffer:0,byteOffset:verts.length*4,byteLength:norm.length*4,target:34962},{buffer:0,byteOffset:(verts.length+norm.length)*4,byteLength:indices.length*2,target:34963}],accessors:[{bufferView:0,componentType:5126,count:24,type:'VEC3',min:[0,0,0],max:[1,1,1]},{bufferView:1,componentType:5126,count:24,type:'VEC3'},{bufferView:2,componentType:5123,count:36,type:'SCALAR',min:[0],max:[23]}]};
}
root.Oficina={finishes,defaults,labels,fromText,project,pack,model3d};
if(typeof module==='object')module.exports=root.Oficina;
})(typeof globalThis==='object'?globalThis:this);
