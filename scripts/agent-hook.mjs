import { readFileSync, realpathSync } from 'node:fs';
import { isAbsolute,relative,resolve,dirname,sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const allowedShell=new Set(['git status','git status --short','git diff --stat']);
const protectedRoots=['specs','tests/protected','changes/accepted.json','.github',
  '.git','.githooks','.claude','.codex','scripts','package.json','package-lock.json','.gitattributes'];

function protectedPath(candidate,cwd){
  if(typeof candidate!=='string' || !candidate.trim() || /[\0\r\n]/.test(candidate)) return true;
  const path=resolve(cwd,candidate);
  let current=path;
  let real;
  while (!real) {
    try { real=realpathSync(current); }
    catch(error) {
      if (error.code!=='ENOENT' || current===dirname(current)) return true;
      current=dirname(current);
    }
  }
  const relocated=resolve(real,relative(current,path));
  for (const location of [path,relocated]) {
    const rel=relative(root,location).split(sep).join('/').toLowerCase();
    if (!rel || rel==='..' || rel.startsWith('../') || isAbsolute(rel) ||
        protectedRoots.some((entry)=>rel===entry || rel.startsWith(entry+'/'))) return true;
  }
  return false;
}

try {
  const event=JSON.parse(readFileSync(0,'utf8'));
  const input=event.tool_input ?? {};
  const cwd=event.tool_cwd || input.workdir || event.cwd || root;
  let blocked=true;
  if (['Bash','shell_command','exec_command'].includes(event.tool_name)){
    blocked=resolve(cwd)!==root || !allowedShell.has((input.command ?? input.cmd ?? '').trim());
  } else if (['Edit','Write','MultiEdit'].includes(event.tool_name)) {
    blocked=protectedPath(input.file_path,cwd);
  } else if (event.tool_name==='apply_patch') {
    const patch=typeof input==='string' ? input : input.patch ?? input.command ?? '';
    const paths=Array.from(patch.matchAll(/^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/gm), (match)=>match[1].trim());
    blocked=!paths.length || paths.some((path)=>protectedPath(path,cwd));
  }
  if (blocked) {
    console.error('Verja local: operación fuera de las permitidas. Las reglas, el oráculo y los controles requieren revisión humana.');
    process.exitCode=2;
  }
} catch {
  console.error('Verja local: entrada del hook inválida.');
  process.exitCode=2;
}
