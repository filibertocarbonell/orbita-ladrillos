import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from '../scripts/server.mjs';
import { newGame, launch, tick, HEIGHT } from '../src/engine.mjs';

test('FR8: completar un tablero avanza y el tercero finaliza la partida',()=>{
  const s=newGame();
  for(let level=0;level<3;level+=1){
    assert.equal(s.level,level);
    launch(s);
    s.bricks.forEach((b)=>{ b.alive=false; });
    tick(s);
    assert.equal(s.phase,level===2?'won':'level-clear');
    if(level<2) launch(s);
  }
});
test('FR8: al agotar vidas termina la partida',()=>{
  const s=newGame();
  for(let i=0;i<3;i+=1){
    launch(s);
    s.balls[0].y=HEIGHT+20;
    tick(s);
  }
  assert.equal(s.phase,'lost');
  assert.equal(s.lives,0);
  assert.equal(newGame().lives,3);
});
test('servidor: sirve activos, limita métodos y excluye archivos privados',async(t)=>{
  const server=createServer({token:'test-only'});
  await new Promise((resolve)=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise((resolve)=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  const page=await fetch(base);
  assert.equal(page.status,200);
  assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  assert.match(await page.text(),/Órbita de ladrillos/);
  const css=await fetch(base+'/src/game.css',{method:'HEAD'});
  assert.equal(css.status,200);
  assert.equal(await css.text(),'');
  assert.equal((await fetch(base+'/tests/protected/oracle.mjs')).status,404);
  assert.equal((await fetch(base+'/src/%2e%2e/.run/server.json')).status,404);
  assert.equal((await fetch(base+'/__stop',{method:'POST'})).status,405);
});
