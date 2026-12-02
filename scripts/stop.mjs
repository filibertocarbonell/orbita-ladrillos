import { readFile } from 'node:fs/promises';
const lease = new URL('../.run/server.json',import.meta.url);
try {
  const {port,token} = JSON.parse(await readFile(lease,'utf8'));
  if (!Number.isInteger(port) || port < 1024 || port > 65535 || !/^[a-f0-9]{64}$/.test(token)) {
    throw new Error('La sesión registrada es inválida.');
  }
  const response = await fetch('http://127.0.0.1:'+port+'/__stop',{
    method:'POST', headers:{authorization:'Bearer '+token}, signal:AbortSignal.timeout(3000)
  });
  if (response.status !== 204) throw new Error('El proceso activo no reconoció esta sesión.');
  for(let i=0;i<60;i+=1) {
    await new Promise((resolve)=>setTimeout(resolve,50));
    try {
      const current = JSON.parse(await readFile(lease,'utf8'));
      if (current.token !== token) break;
    } catch(error) {
      if (error.code === 'ENOENT') break;
      throw error;
    }
    if (i===59) throw new Error('Se solicitó la parada y todavía queda una sesión registrada.');
  }
  console.log('Servidor detenido.');
} catch(error) {
  if (error.code === 'ENOENT') console.log('El servidor ya está detenido.');
  else {
    console.error(error.message+' Comprueba la sesión y consulta la recuperación en README.md.');
    process.exitCode=1;
  }
}
