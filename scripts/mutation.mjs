import { mkdtemp,mkdir,readFile,writeFile,copyFile,rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const root=new URL('../',import.meta.url);
const staging=await mkdtemp(join(tmpdir(),'orbita-mutation-'));
try {
  for(const dir of ['src','tests/protected']) await mkdir(join(staging,dir),{recursive:true});
  for(const name of ['src/engine.mjs','src/levels.mjs','tests/protected/oracle.mjs']) {
    await copyFile(new URL(name,root),join(staging,name));
  }
  const rules=await readFile(new URL('src/rules.mjs',root),'utf8');
  const mutated=rules.replace('MULTIBALL_LIMIT = 200;', 'MULTIBALL_LIMIT = 201;');
  if (mutated===rules) throw new Error('El ensayo debe actualizarse al ratificar un tope distinto.');
  await writeFile(join(staging,'src/rules.mjs'),mutated);
  const run=spawnSync(process.execPath,['--test','--test-reporter=tap','tests/protected/oracle.mjs'],{cwd:staging,encoding:'utf8'});
  if(run.status!==1 || !/not ok[^\n]*FR2: 67 bolas producen 200/.test(run.stdout) ||
     !/201 !== 200/.test(run.stdout)) {
    throw new Error('El oráculo no detectó la mutación prevista. '+[run.error?.message,run.stdout,run.stderr].filter(Boolean).join('\n'));
  }
  console.log('Trinquete: mutación aislada 200 → 201 rechazada por FR2. La implementación original está intacta.');
} finally {
  await rm(staging,{recursive:true,force:true});
}
