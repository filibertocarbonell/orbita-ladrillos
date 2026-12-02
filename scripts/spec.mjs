import { readFile,writeFile } from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const file=(name)=>new URL(name,root);
const readJson=async(name)=>JSON.parse(await readFile(file(name),'utf8'));

export function applyDeltas(base,deltas) {
  const {rules}=structuredClone(base);
  let {revision}=base;
  const ids=new Set();
  for(const delta of deltas){
    if (delta.baseRevision!==revision) throw new Error('Delta '+delta.id+': base '+delta.baseRevision+' en conflicto con revisión '+revision+'.');
    if (!delta.id || ids.has(delta.id) || delta.status!=='accepted' || delta.revision!==revision+1 ||
        !delta.reason?.trim() || !delta.requestedBy?.trim() || !delta.approvedBy?.trim() ||
        !Array.isArray(delta.affectedTests) || !delta.affectedTests.length || !Object.keys(delta.rules??{}).length) {
      throw new Error('Delta incompleto o sin registro de ratificación: '+delta.id);
    }
    for (const [id,rule] of Object.entries(delta.rules)) {
      if (!/^FR[1-9][0-9]*$/.test(id) || typeof rule!=='string' || !rule.trim()) throw new Error('Regla inválida en delta: '+id);
      rules[id]=rule;
    }
    ids.add(delta.id);
    revision=delta.revision;
  }
  return {revision,rules};
}

export async function specText() {
  const {revision,rules}=applyDeltas(await readJson('specs/base.json'),await readJson('changes/accepted.json'));
  return [
    '# Especificación vigente', '', 'Generada desde la base y los deltas aceptados. Revisión '+revision+'.',
    '', ...Object.entries(rules).map(([id,text])=>'- **'+id+'** '+text), ''
  ].join('\n');
}
if (process.argv[2]==='--write') await writeFile(file('specs/current.md'),await specText());
