import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
let html=readFileSync(new URL('../web/index.html',import.meta.url),'utf8');
html=html.replace('/*__DESIGN_CSS__*/',()=>readFileSync(new URL('../web/design.css',import.meta.url),'utf8')).replace('/*__ENHANCED_APP__*/',()=>readFileSync(new URL('../web/enhanced.js',import.meta.url),'utf8').replace('const special=',()=>readFileSync(new URL('../web/endlers.js',import.meta.url),'utf8')+'\n'+readFileSync(new URL('../web/upgrade.js',import.meta.url),'utf8')+'\nconst special='));
writeFileSync(new URL('../web/page.mjs',import.meta.url),'export default '+JSON.stringify(gzipSync(html).toString('base64'))+';');

writeFileSync(new URL('../web/demo.mjs',import.meta.url),'export default '+JSON.stringify(readFileSync(new URL('../web/assets/demo-fish.webp',import.meta.url)).toString('base64'))+';');
