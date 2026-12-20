// Multinomial Naive Bayes, trained locally on Portuguese usage examples.
(function(root){
const examples=[
['guardar louças e pratos','guardar roupas sapatos e bolsas','esconder brinquedos','guardar panelas utensílios na cozinha','esconder documentos papéis pastas','guardar toalhas banheiro','guardar alimentos despensa','organizar sapatos calçados','produtos de limpeza lavanderia','manter objetos fechados com portas','arquivo fechado com chave','guardar taças copos talheres','fechado portas'],
['organizar livros biblioteca','livros de estudo escritório','acomodar coleção de quadrinhos','expor livros revistas discos','muitos livros e enfeites','organizar pastas com nichos','organizar brinquedos em prateleiras','aberta para livros','biblioteca sala de leitura','guardar livros e revistas','exibir coleção de vinis','livros gibis mangás','livros'],
['apoiar vasos na parede','expor plantas suspensas','acima do sofá','sobre cama quadros fotos','parede acima da mesa','apoiar objetos na parede','expor porta retratos enfeites','flutuante parede','acima da televisão','suporte suspenso para plantas','expor vasos temperos cozinha','livros na parede','quadros na parede']
];
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const tokens=s=>(clean(s).match(/[a-z]{4,}/g)||[]).map(x=>x.replace(/s$/,'')).filter(t=>!['para','quero','sala','cozinha','movel','minha','meu','guardar'].includes(t));
const vocab=new Set(),models=examples.map(group=>{
 const counts=new Map(),words=tokens(group.join(' '));
 for(const w of words){vocab.add(w);counts.set(w,1+(counts.get(w)||0))}
 return {counts,total:words.length};
});
root.suggest=(input,o,presets)=>{
 let t=clean(input).replace(/centimetros?/g,'cm').replace(/milimetros?/g,'mm').replace(/metros?/g,'m').replace(/\blarg[oa]\b/g,'largura').replace(/\balt[oa]\b/g,'altura').replace(/\bprofund[ao]\b/g,'profundidade').replace(/\bpor\b/g,'x');
 const words=tokens(t).filter(w=>vocab.has(w));
 const scores=models.map(m=>words.reduce((s,w)=>s+Math.log(((m.counts.get(w)||0)+1)/(m.total+vocab.size)),0));
 const explicit=/\b(armario|balcao|gabinete|sapateira|aparador)\b/.test(t)?0:/\b(estante|nichos?)\b/.test(t)?1:/\bprateleira\b/.test(t)&&!/(uma|1) prateleira interna/.test(t)?2:null;
 if(/\b(sofa|cadeira|mesa|cama|cadeiras|mesas|mesinha|criado mudo|bancada|escrivaninha|escrivaninha|beliche|banco|penteadeira|guarda[- ]roupa|gaveteiro|cama de casal|rack|escrivaninha|closet)\b/.test(t)&&explicit===null||(!words.length&&explicit===null))return {error:'Ainda não encontrei um modelo para esse pedido. Experimente um armário, uma estante ou uma prateleira caixa.'};
 const idx=explicit??scores.indexOf(Math.max(...scores));
 const base={...o.defaults,...presets[idx].config,lock:'nao'};
 const parsed=o.fromText(t,base),p=parsed.p;
 if(parsed.unsupported||/\b(tres|quatro|cinco|seis|[3-9]|\d{2,}) portas?\b|\b(sete|oito|nove|dez|[7-9]|\d{2,}) prateleiras?\b|\b(espelho|rodizio|pistao|basculante|cabideiro|gavetas?|deslizantes?)\b/.test(t)||idx!==0&&/\b(uma|duas|[12]) portas?/.test(t))return {error:'Esse pedido inclui uma opção indisponível. O estúdio aceita até duas portas de abrir, seis prateleiras internas e nenhum gaveteiro. Revise a descrição. O modelo anterior foi mantido.'};
 if(idx===0&&parsed.recognized.includes('acabamento da caixa')&&!parsed.recognized.includes('acabamento das portas'))p.front=p.color;
 if(/sem puxador/.test(t))p.pull='nenhum';
 if(/com chave/.test(t)&&p.doors)p.lock='sim';
 if(!p.doors)p.lock='nao';
 const m=t.match(/mdf(?: de)?\s*(15|18|25)\s*mm/);if(m)p.t=Number(m[1]);
 return {p,info:'Sugestão: '+o.labels[p.type].toLowerCase()+'. Confira todas as medidas e materiais. O que ficou em aberto recebeu valores sugeridos.'};
};
})(globalThis);
