import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { createServer } from './server.mjs';

const runDirectory = new URL('../.run/',import.meta.url);
const lease = new URL('server.json',runDirectory);
const port = Number(process.env.ORBITA_PORT || 4173);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('ORBITA_PORT debe estar entre 1024 y 65535.');
const token = randomBytes(32).toString('hex');
let stopping = false;
let ownsLease = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  await new Promise((resolve) => server.close(resolve));
  if (ownsLease) await unlink(lease);
}
const server = createServer({ token, onStop: () => { void stop().catch(reportError); } });
function reportError(error) {
  console.error(error.message);
  process.exitCode = 1;
}
await mkdir(runDirectory,{recursive:true});
try {
  await writeFile(lease,JSON.stringify({port,token,pid:process.pid}),{flag:'wx',mode:0o600});
  ownsLease = true;
  await new Promise((resolve,reject) => {
    server.once('error',reject);
    server.listen(port,'127.0.0.1',() => {
      server.removeListener('error',reject);
      resolve();
    });
  });
  for (const signal of ['SIGINT','SIGTERM']) process.on(signal,() => { void stop().catch(reportError); });
  console.log('Órbita de ladrillos disponible en http://127.0.0.1:'+port);
} catch(error) {
  if (ownsLease) await unlink(lease);
  if (error.code === 'EEXIST') {
    const state = JSON.parse(await readFile(lease,'utf8'));
    reportError(new Error('Ya existe una sesión en el puerto '+state.port+'. Usa node scripts/stop.mjs.'));
  } else reportError(error);
}
