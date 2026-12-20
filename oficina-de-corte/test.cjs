const assert=require('node:assert/strict'),e=require('./dist/engine.js');
const run=(params)=>{const p={...e.defaults,...params};const d=e.project(p);assert.deepEqual(d.err,[]);return {p,d,m:e.pack(d.parts,p)};};
const parsed=e.fromText('Armário 80 x 85 x 40 cm, duas portas areia, freijó e fechadura');
assert.deepEqual([parsed.p.w,parsed.p.h,parsed.p.d,parsed.p.doors,parsed.p.color,parsed.p.front,parsed.p.lock],[800,850,400,2,'freijo','areia','sim']);
const explicit=e.fromText('estante de 0,8 m de largura, altura: 1000 mm e 35 cm de profundidade, três prateleiras');
assert.deepEqual([explicit.p.type,explicit.p.w,explicit.p.h,explicit.p.d,explicit.p.n,explicit.p.doors],['estante',800,1000,350,3,0]);
assert.equal(e.fromText('Armário com gavetas e portas de correr').unsupported,true);
const a=run(parsed.p),b=run({...parsed.p,d:450});
assert.deepEqual(a.d.size,[800,850,439]);assert.equal(a.d.parts.find(x=>x.name==='Laterais').b,400);assert.equal(b.d.parts.find(x=>x.name==='Laterais').b,450);
assert.ok(a.d.hardware.some(v=>/Fechadura/.test(v[0])));assert.equal(a.m.sheets.length,3);
const shelf=run({type:'prateleira',w:1200,h:90,d:350});
assert.deepEqual(shelf.d.parts.map(x=>[x.a,x.b,x.q]),[[1200,350,2],[1200,54,1],[332,54,2]]);
assert.ok(e.project({...e.defaults,w:NaN}).err.length);
assert.ok(e.project({...e.defaults,type:'prateleira',h:50,t:25}).err.length);
assert.ok(run({sw:600,sh:440}).m.bad.length>0);
let scenarios=0;
for(const type of ['armario','estante','prateleira'])for(const sw of [1200,2750])for(const t of [15,18,25])for(const color of ['freijo','branco']){
 const x=run({type,sw,t,color,w:type==='prateleira'?1100:960,h:type==='prateleira'?100:1100,d:360,n:2});
 const used=x.m.sheets.flatMap(s=>s.cuts);
 assert.equal(used.length+x.m.bad.length,x.d.parts.reduce((a,b)=>a+b.q,0));
 assert.equal(new Set([...used,...x.m.bad].map(c=>c.serial)).size,used.length+x.m.bad.length);
 for(const s of x.m.sheets)for(const [i,c] of s.cuts.entries()){
  assert.equal(s.key,c.color+'|'+c.t); assert.ok(!c.grain||!c.turned);
  assert.ok(c.x>=x.p.margin&&c.y>=x.p.margin&&c.x+c.w<=x.p.sw-x.p.margin&&c.y+c.h<=x.p.sh-x.p.margin);
  for(const d of s.cuts.slice(i+1))assert.ok(c.x+c.w+x.p.kerf<=d.x||d.x+d.w+x.p.kerf<=c.x||c.y+c.h+x.p.kerf<=d.y||d.y+d.h+x.p.kerf<=c.y);
 }
 scenarios++;
}
const gl=e.model3d(a.d.boxes);
assert.equal(gl.asset.version,'2.0');assert.equal(gl.nodes.length,a.d.boxes.length);
assert.equal(Buffer.from(gl.buffers[0].uri.split(',')[1],'base64').length,gl.buffers[0].byteLength);
assert.equal(gl.nodes[0].scale[1],.85);
console.log('OK: descrição, dimensões, ferragens, bloqueios, malha glTF e '+scenarios+' cenários de chapas.');
const fixtures=require('./tools/fixtures.cjs');
assert.equal(fixtures.length,4);
assert.equal(new Set(fixtures.map(x=>x.id)).size,4);
for(const f of fixtures){
 assert.equal(f.plan.bad.length,0);
 assert.ok(f.plan.sheets.length>0);
 assert.equal(f.data.parts.reduce((s,x)=>s+x.q,0),f.plan.sheets.reduce((s,x)=>s+x.cuts.length,0));
}
console.log('OK: 4 referências consistentes com seus planos de corte.');
require('./dist/intent.js');
const suggestProject=text=>suggest(text,e,require('./dist/presets.js'));
for (const [text,type] of [['preciso de um lugar para meus livros','estante'],['quero guardar louças','armario'],['expor vasos na parede','prateleira'],['quero uma mesa',undefined],['quero um armário com gavetas',undefined],['um armário com 3 portas',undefined]]){
 const result=suggestProject(text);assert.equal(result.p?.type,type);if(!type)assert(result.error);
}
const custom=suggestProject('Quero um armário de freijó de 90 × 75 × 42 cm com duas portas verde oliva.').p;
assert.deepEqual([custom.w,custom.h,custom.d,custom.front,custom.color],[900,750,420,'verde','freijo']);
console.log('OK: 7 pedidos em português.');
