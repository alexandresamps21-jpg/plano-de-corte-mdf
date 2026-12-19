const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const page = fs.readFileSync('index.html','utf8');
const code = page.match(/<script>([\s\S]*?)<\/script>/)[1];
const nodes = new Map();
const ctx = new Proxy({}, {get: () => () => {}});
const get = id => {
  if (!nodes.has(id)) nodes.set(id, {width: 900, height: 516, value: 'freijo', selectedOptions: [{textContent:'Freijó'}],
    getContext: () => ctx, addEventListener(event, handler){this[event] = handler;}});
  return nodes.get(id);
};
vm.runInNewContext(code,{document:{getElementById:get}});
assert.match(get('parts').innerHTML,/1200 × 300<\/td><td>4/);
assert.match(get('parts').innerHTML,/1200 × 54<\/td><td>2/);
assert.match(get('parts').innerHTML,/282 × 54<\/td><td>4/);
assert.match(get('packing').textContent,/uma chapa/);
get('length').valueAsNumber = 1200;
get('depth').valueAsNumber = 350;
get('height').valueAsNumber = 90;
get('dimensions').submit({preventDefault(){}});
assert.match(get('parts').innerHTML,/1200 × 350/);
assert.match(get('parts').innerHTML,/332 × 54/);
console.log('OK: peças padrão, uma chapa e atualização de profundidade.');