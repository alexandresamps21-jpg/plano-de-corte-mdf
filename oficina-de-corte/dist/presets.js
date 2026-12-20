(function(root){
const presets=[
 {id:'orla',name:'Orla',kind:'Armário baixo',caption:'Freijó · verde oliva',desc:'Duas portas, um vão interno ajustável e fechadura opcional.',config:{type:'armario',w:900,h:750,d:420,t:18,n:1,doors:2,color:'freijo',front:'verde',pull:'barra',lock:'sim'}},
 {id:'vao',name:'Vão',kind:'Estante aberta',caption:'Nogueira',desc:'Três prateleiras para organizar livros e objetos.',config:{type:'estante',w:700,h:1400,d:320,t:18,n:3,doors:0,color:'nogueira',front:'nogueira',pull:'nenhum',lock:'nao'}},
 {id:'linha',name:'Linha',kind:'Prateleira caixa',caption:'Freijó',desc:'Caixa com fundo aberto; a fixação é validada à parte.',config:{type:'prateleira',w:1200,h:90,d:250,t:18,n:0,doors:0,color:'freijo',front:'freijo',pull:'nenhum',lock:'nao'}},
 {id:'duna',name:'Duna',kind:'Armário estreito',caption:'Areia · grafite',desc:'Uma porta e dois níveis internos ajustáveis.',config:{type:'armario',w:440,h:980,d:380,t:18,n:2,doors:1,color:'areia',front:'grafite',pull:'botao',lock:'nao'}}
];
 root.OficinaPresets=presets;
 if(typeof module==='object')module.exports=presets;
})(typeof globalThis==='object'?globalThis:this);
