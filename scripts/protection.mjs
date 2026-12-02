import { createHash } from 'node:crypto';
import { readFile,writeFile } from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const manifest=new URL('specs/protected.sha256.json',root);
const names=[
  'specs/base.json','specs/current.md','changes/accepted.json','tests/protected/oracle.mjs',
  'tests/protected/multiball-cases.mjs','tests/browser.test.mjs',
  'scripts/spec.mjs','scripts/portable.mjs','scripts/protection.mjs','scripts/verify.mjs','scripts/mutation.mjs',
  'scripts/agent-hook.mjs','.codex/hooks.json','.claude/settings.json','.github/workflows/verify.yml',
  '.githooks/pre-commit','.gitattributes','package.json','package-lock.json'
];
export async function protectedHashes() {
  return Object.fromEntries(await Promise.all(names.map(async (name)=>[
    name,createHash('sha256').update((await readFile(new URL(name,root),'utf8')).replace(/\r\n/g,'\n')).digest('hex')
  ])));
}
export async function checkProtection() {
  const expected=JSON.parse(await readFile(manifest,'utf8'));
  const actual=await protectedHashes();
  const changed=[...new Set([...Object.keys(expected),...Object.keys(actual)])]
    .filter((name)=>expected[name]!==actual[name]);
  if(changed.length) throw new Error('Protección local: archivos cambiados sin actualizar el sello: '+changed.join(', '));
}
if(process.argv[2]==='--write') await writeFile(manifest,JSON.stringify(await protectedHashes(),null,2)+'\n');
