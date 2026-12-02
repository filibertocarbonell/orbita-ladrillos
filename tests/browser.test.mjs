import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { createServer } from '../scripts/server.mjs';

const browser = process.env.BROWSER_BIN || 'google-chrome';

async function findGamePage(profile, url) {
  const deadline = Date.now()+15000;
  while (Date.now()<deadline) {
    try {
      const [port] = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n');
      const response = await fetch('http://127.0.0.1:'+port+'/json/list', {
        signal: AbortSignal.timeout(1000)
      });
      if (response.ok) {
        const targets = await response.json();
        const page = targets.find((target) => target.type === 'page' && target.url === url);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch (error) {
      // The DevTools endpoint is not ready yet.
      if (error.code !== 'ENOENT' && !['TimeoutError', 'TypeError'].includes(error.name)) throw error;
    }
    await delay(50);
  }
  throw new Error('El navegador no abrió la página del juego.');
}

test('navegador: carga, inicia y reinicia una partida real', {timeout: 30000}, async (t) => {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = 'http://127.0.0.1:'+server.address().port+'/';
  const profile = await mkdtemp(join(tmpdir(), 'orbita-browser-'));
  const process = spawn(browser, [
    '--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
    '--no-default-browser-check', '--remote-debugging-address=127.0.0.1',
    '--remote-debugging-port=0', '--user-data-dir='+profile, url,
  ], {stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true});
  let diagnostics = '';
  process.stderr.setEncoding('utf8');
  process.stderr.on('data', (data) => { diagnostics = (diagnostics+data).slice(-1500); });
  const stopped = new Promise((resolve) => process.once('close', resolve));
  const startupError = new Promise((_, reject) => process.once('error', reject));
  t.after(async () => {
    process.kill();
    await stopped;
    await rm(profile, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
  });
  let endpoint;
  try {
    endpoint = await Promise.race([startupError, findGamePage(profile, url)]);
  } catch (error) {
    throw new Error(error.message+(diagnostics ? '\n'+diagnostics : ''), {cause: error});
  }
  const socket = new WebSocket(endpoint);
  t.after(() => socket.close());
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, {once: true});
    socket.addEventListener('error', () => reject(new Error('No se abrió Chrome DevTools.')), {once: true});
  });

  const response = new Promise((resolve) => {
    socket.addEventListener('message', (message) => {
      const result = JSON.parse(message.data);
      if (result.id === 1) resolve(result);
    });
  });
  socket.send(JSON.stringify({
    id: 1, method: 'Runtime.evaluate', params: {
      expression: '('+ (async function () {
        const byId = (id) => document.getElementById(id);
        const wait = async (condition, step) => {
          for (let attempt = 0; attempt < 60; attempt += 1) {
            if (condition()) return;
            await new Promise((resolve) => setTimeout(resolve, 25));
          }
          throw new Error('No se verificó: '+step);
        };
        const action = byId('action');
        const pause = byId('pause');
        const board = byId('board');
        await wait(() => byId('announcement').textContent === 'Pulsa para empezar' &&
          board.getContext('2d').getImageData(10, 10, 1, 1).data[3] === 255, 'tablero dibujado');
        action.focus();
        action.click();
        await wait(() => byId('overlay').hidden && !pause.disabled &&
          document.activeElement === board, 'partida iniciada');
        pause.click();
        await wait(() => !byId('overlay').hidden && action.textContent === 'Continuar', 'pausa');
        byId('reset').click();
        await wait(() => action.textContent === 'Jugar' && byId('lives').textContent === '3' &&
          byId('points').textContent === '0000', 'reinicio');
        return true;
      }).toString()+')()',
      awaitPromise: true, returnByValue: true,
    }
  }));
  const message = await response;
  assert.equal(message.result?.result?.value, true,
    message.result?.exceptionDetails?.exception?.description ?? message.error?.message);
});
