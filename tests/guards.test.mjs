import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { applyDeltas } from '../scripts/spec.mjs';
const cwd=fileURLToPath(new URL('../',import.meta.url));
test('el hook deniega edición directa y por patch del oráculo',()=>{
  const send=(tool_name,tool_input)=>spawnSync(process.execPath,['scripts/agent-hook.mjs'],
    {cwd,input:JSON.stringify({tool_name,tool_input,cwd}),encoding:'utf8'}).status;
  assert.equal(send('Edit',{file_path:'tests/protected/oracle.mjs'}),2);
  assert.equal(send('apply_patch',{patch:'*** Begin Patch\n*** Move to: specs/current.md\n*** End Patch'}),2);
  assert.equal(send('Bash',{command:'git status --short'}),0);
  assert.equal(send('Bash',{command:'node scripts/verify.mjs && git push'}),2);
  assert.equal(send('Write',{file_path:'src/rules.mjs'}),0);
});
test('un delta obsoleto y una propuesta sin ratificar son rechazados',()=>{
  const base={revision:1,rules:{FR2:'200'}};
  const delta={id:'D-1',baseRevision:1,revision:2,status:'accepted',reason:'Ejemplo',
    requestedBy:'Solicitante',approvedBy:'Responsable',affectedTests:['FR2'],rules:{FR2:'250'}};
  const result=applyDeltas(base,[delta]);
  assert.equal(result.rules.FR2,'250');
  assert.equal(base.rules.FR2,'200');
  assert.throws(()=>applyDeltas(base,[delta,{...delta,id:'D-2'}]),/conflicto/);
  assert.throws(()=>applyDeltas(base,[{...delta,status:'proposed'}]),/ratificación/);
});
