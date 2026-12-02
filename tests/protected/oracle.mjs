import assert from 'node:assert/strict';
import test from 'node:test';
import { multiplierTotal, orderImpacts, destroyImpactedBricks } from '../../src/rules.mjs';
import { newGame, launch, tick, HEIGHT } from '../../src/engine.mjs';
import { belowCap, reachesCap, capTestName } from './multiball-cases.mjs';

const brick = (id, x=10, y=100, kind='multiplier', hp=1) => ({ id,x,y,w:62,h:20,kind,hp,alive:true });
const ball = (id, x=30, y=128, vy=-305) => ({id,x,y,vx:0,vy});
const hit = (brick, id) => ({brick,ball:ball(id)});

test('FR1: 1 y 2 bolas producen 3 y 6',()=>{
  assert.equal(multiplierTotal(1),3);
  assert.equal(multiplierTotal(2),6);
});
test('FR2: por debajo del límite se conserva el triple',()=>{
  assert.equal(multiplierTotal(belowCap.input),belowCap.expected);
});
test(capTestName,()=>assert.equal(multiplierTotal(reachesCap.input),reachesCap.expected));
test('FR2: propiedad exhaustiva en las entradas válidas',()=>{
  for(let n=0;n<=reachesCap.expected;n+=1){
    const expected=Math.min(n*3,reachesCap.expected);
    assert.equal(multiplierTotal(n),expected);
  }
});
test('FR1: un último ladrillo multiplicador puntúa y cierra el nivel sin crear bolas',()=>{
  const s=newGame();
  launch(s);
  s.balls=[ball(0,30,127)];
  s.bricks=[brick(1)];
  s.nextBall=1;
  tick(s);
  assert.equal(s.score,50);
  assert.equal(s.phase,'level-clear');
  assert.equal(s.balls.length,1);
  assert.equal(s.nextBall,1);
});
test('FR3: dos impactos simultáneos producen una destrucción y 50 puntos',()=>{
  const b=brick(10), s={score:0};
  assert.equal(destroyImpactedBricks(s,[hit(b,2),hit(b,1)]),1);
  assert.equal(s.score,50);
  assert.equal(b.alive,false);
  assert.equal(destroyImpactedBricks(s,[hit(b,3)]),0);
  assert.equal(s.score,50);
});
test('FR4: romper, no tocar, activa el multiplicador',()=>{
  const b=brick(10,10,100,'multiplier',2), s={score:0};
  assert.equal(destroyImpactedBricks(s,[hit(b,1)]),0);
  assert.equal(b.hp,1);
  assert.equal(s.score,0);
  assert.equal(destroyImpactedBricks(s,[hit(b,2)]),1);
  assert.equal(s.score,50);
});
test('FR5: orden estable por Y, X e identificadores',()=>{
  const events=[hit(brick(3,10,100),6),hit(brick(5,2,100),1),hit(brick(1,1,101),2),
    hit(brick(9,99,1),2),hit(brick(2,10,100),5),hit(brick(2,10,100),1)];
  assert.deepEqual(events.sort(orderImpacts).map((e)=>[e.brick.id,e.ball.id]),
    [[9,2],[5,1],[2,1],[2,5],[3,6],[1,2]]);
});
test('FR6: un multiplicador da 50 puntos base en el motor y triplica dos bolas',()=>{
  const s=newGame();
  launch(s);
  s.balls=[ball(0,30,127),ball(1,730,490)];
  s.nextBall=2;
  s.bricks=[brick(1),brick(2,510,100,'regular')];
  tick(s);
  assert.equal(s.score,50);
  assert.equal(s.balls.length,6);
  assert.equal(new Set(s.balls.map((b)=>b.id)).size,6);
});
test('FR7: cae una de dos bolas y se conserva la vida',()=>{
  const s=newGame();
  launch(s);
  s.balls=[ball(0,30,HEIGHT+7,200),ball(1,730,490)];
  tick(s);
  assert.equal(s.lives,3);
  assert.equal(s.balls.length,1);
});
test('FR7: cae la última y se pierde una vida, una sola vez',()=>{
  const s=newGame();
  launch(s);
  s.balls=[ball(0,30,HEIGHT+7,200)];
  tick(s);
  tick(s);
  assert.equal(s.lives,2);
  assert.equal(s.phase,'ready');
});
