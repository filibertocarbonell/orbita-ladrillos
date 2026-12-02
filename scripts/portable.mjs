import { createHash } from 'node:crypto';
import { readFile,writeFile } from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const read=async(name)=>(await readFile(new URL(name,root),'utf8')).replace(/\r\n/g,'\n');
const css='\n'+await read('src/game.css');
const modules=await Promise.all(['rules','levels','engine','game'].map(async(name)=>(
  (await read('src/'+name+'.mjs')).replace(/^import .*;\n/gm,'').replace(/^export /gm,'')
)));
const js='\n'+modules.join('\n');
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw new Error('Un activo incluye un cierre HTML y no se puede incrustar.');
const hash=(source)=>createHash('sha256').update(source).digest('base64');
const html=(await read('index.html'))
  .replace(/script-src 'self'; style-src 'self'/,"script-src 'sha256-"+hash(js)+"'; style-src 'sha256-"+hash(css)+"'")
  .replace('<link rel="stylesheet" href="./src/game.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="./src/game.mjs"></script>',()=>'<script type="module">'+js+'</script>');
if(!html.includes('<script type="module">'+js+'</script>') || !html.includes('<style>'+css+'</style>')) {
  throw new Error('La plantilla ha cambiado y no se generó una vista reproducible.');
}
await writeFile(process.argv[2]??'Orbita_de_ladrillos.html',html);
