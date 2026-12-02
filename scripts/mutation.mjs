import { mkdtemp,mkdir,readFile,writeFile,copyFile,rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { reachesCap } from '../tests/protected/multiball-cases.mjs';
const root=new URL('../',import.meta.url);
const staging=await mkdtemp(join(tmpdir(),'orbita-mutation-'));
try {
  for(const dir of ['src','tests/protected']) await mkdir(join(staging,dir),{recursive:true});
  for(const name of ['src/engine.mjs','src/levels.mjs','tests/protected/oracle.mjs','tests/protected/multiball-cases.mjs']) {
    await copyFile(new URL(name,root),join(staging,name));
  }
  const rules=await readFile(new URL('src/rules.mjs',root),'utf8');
  const original=reachesCap.expected;
  const regression=original+1;
  if (reachesCap.input*3<regression) throw new Error('El caso del oráculo no distingue ambos límites.');
  const mutated=rules.replace('MULTIBALL_LIMIT = '+original+';', 'MULTIBALL_LIMIT = '+regression+';');
  if (mutated===rules) throw new Error('No se encontró el límite acordado en la implementación.');
  await writeFile(join(staging,'src/rules.mjs'),mutated);
  const run=spawnSync(process.execPath,['--test','--test-reporter=tap','tests/protected/oracle.mjs'],{cwd:staging,encoding:'utf8'});
  if(run.status!==1 || !/not ok[^\n]*FR2: se aplica el límite acordado/.test(run.stdout) ||
     !run.stdout.includes(regression+' !== '+original)) {
    throw new Error('El oráculo no detectó la mutación prevista. '+[run.error?.message,run.stdout,run.stderr].filter(Boolean).join('\n'));
  }
  console.log('Trinquete: mutación aislada '+original+' → '+regression+' rechazada por FR2.');
} finally {
  await rm(staging,{recursive:true,force:true});
}
