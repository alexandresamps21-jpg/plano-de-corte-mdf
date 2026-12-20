const e=require('../dist/engine'), presets=require('../dist/presets');
module.exports=presets.map(x=>{const settings={...e.defaults,...x.config},data=e.project(settings);if(data.err.length)throw Error(data.err.join(' '));return {...x,colors:e.finishes,data,plan:e.pack(data.parts,settings),settings};});
if(require.main===module) console.log(JSON.stringify(module.exports));
