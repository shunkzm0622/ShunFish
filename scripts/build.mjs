import {readFileSync,writeFileSync} from 'node:fs';
const html=readFileSync(new URL('../web/index.html',import.meta.url),'utf8');
writeFileSync(new URL('../web/page.mjs',import.meta.url),'export default '+JSON.stringify(html)+';');
