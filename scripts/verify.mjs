import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkProtection } from './protection.mjs';
import { specText } from './spec.mjs';

const root=new URL('../',import.meta.url);
const read=(name)=>readFile(new URL(name,root),'utf8');
assert.ok(Number(process.versions.node.split('.')[0])>=22,'Se requiere Node 22 o superior.');
await checkProtection();
assert.equal((await read('specs/current.md')).replace(/\r\n/g,'\n'),await specText(),'Vista vigente desactualizada.');

const pkg=JSON.parse(await read('package.json'));
const lock=JSON.parse(await read('package-lock.json'));
for(const group of ['dependencies','devDependencies','optionalDependencies','peerDependencies']) {
  assert.equal(Object.keys(pkg[group]??{}).length,0,'El proyecto base no incorpora dependencias npm.');
}
assert.deepEqual(Object.keys(lock.packages),[''],'El archivo de bloqueo contiene dependencias inesperadas.');
if(process.argv.includes('--owners')){
  const owners=(await read('.github/CODEOWNERS')).split(/\r?\n/).filter((line)=>/^\*\s+@[^\s]+/.test(line));
  assert.equal(owners.length,1,'Activa CODEOWNERS con una cuenta o equipo con acceso de escritura.');
}
function run(args){
  const child=spawnSync(process.execPath,args,{cwd:fileURLToPath(root),stdio:'inherit'});
  if(child.error) throw child.error;
  assert.equal(child.status,0,'Fallo de la verja: '+args.join(' '));
}
run(['--check','src/game.mjs']);
run(['--test','tests/protected/oracle.mjs','tests/app.test.mjs','tests/guards.test.mjs']);
if(process.argv.includes('--browser')) run(['--test','tests/browser.test.mjs']);
run(['scripts/mutation.mjs']);
console.log('Verja local superada.');
