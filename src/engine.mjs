import { destroyImpactedBricks, multiplierTotal, orderImpacts } from './rules.mjs';
import { LEVELS } from './levels.mjs';

export const WIDTH = 800;
export const HEIGHT = 620;
export const STEP = 1 / 120;
const PADDLE_Y = 566;
const PADDLE_WIDTH = 116;
const RADIUS = 6;
const SPEED = 305;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

function makeBricks(level) {
  return LEVELS[level].flatMap((row, y) => [...row].flatMap((kind, x) => (
    kind === '.' ? [] : [{
      id: y * 10 + x, x: 52 + x * 71, y: 82 + y * 30, w: 62, h: 20,
      kind: kind === 'M' ? 'multiplier' : 'regular',
      color: kind, hp: kind === 'H' ? 2 : 1, alive: true
    }]
  )));
}

export function newGame() {
  const state = { level: 0, lives: 3, score: 0, nextBall: 0 };
  prepareLevel(state);
  return state;
}

function prepareLevel(state) {
  state.bricks = makeBricks(state.level);
  state.paddleX = WIDTH / 2;
  prepareServe(state);
}

function prepareServe(state) {
  state.phase = 'ready';
  state.balls = [{ id: state.nextBall++, x: state.paddleX, y: PADDLE_Y - RADIUS - 1, vx: 0, vy: 0 }];
}

export function launch(state) {
  if (state.phase === 'level-clear') {
    state.level += 1;
    prepareLevel(state);
    return;
  }
  if (state.phase !== 'ready') return;
  state.phase = 'playing';
  state.balls[0].vx = SPEED * 0.39;
  state.balls[0].vy = -SPEED * Math.sqrt(1 - 0.39 ** 2);
}

function addMultiball(state) {
  const originals = [...state.balls];
  const target = multiplierTotal(originals.length);
  for (let i = originals.length; i < target; i += 1) {
    const source = originals[i % originals.length];
    const angle = Math.atan2(source.vx, -Math.abs(source.vy)) + (i < originals.length * 2 ? 0.38 : -0.38);
    const safeAngle = clamp(angle, -1.14, 1.14);
    state.balls.push({
      id: state.nextBall++, x: source.x, y: source.y,
      vx: SPEED * Math.sin(safeAngle), vy: -SPEED * Math.cos(safeAngle)
    });
  }
}

function touches(ball, brick) {
  return ball.x + RADIUS > brick.x && ball.x - RADIUS < brick.x + brick.w &&
    ball.y + RADIUS > brick.y && ball.y - RADIUS < brick.y + brick.h;
}

function advanceBall(ball, state, bricks) {
  const previousX = ball.x;
  const previousY = ball.y;
  ball.x += ball.vx * STEP;
  ball.y += ball.vy * STEP;
  if (ball.x < RADIUS || ball.x > WIDTH - RADIUS) {
    ball.x = clamp(ball.x, RADIUS, WIDTH - RADIUS);
    ball.vx = -ball.vx;
  }
  if (ball.y < RADIUS) {
    ball.y = RADIUS;
    ball.vy = Math.abs(ball.vy);
  }
  if (ball.vy > 0 && previousY + RADIUS <= PADDLE_Y && ball.y + RADIUS >= PADDLE_Y &&
      Math.abs(ball.x - state.paddleX) <= PADDLE_WIDTH / 2 + RADIUS) {
    const angle = clamp((ball.x - state.paddleX) / (PADDLE_WIDTH / 2), -1, 1) * 1.12;
    ball.y = PADDLE_Y - RADIUS;
    ball.vx = SPEED * Math.sin(angle);
    ball.vy = -SPEED * Math.cos(angle);
  }
  const impact = bricks.find((brick) => touches(ball, brick));
  if (!impact) return null;
  if (previousY + RADIUS <= impact.y || previousY - RADIUS >= impact.y + impact.h) {
    ball.y = previousY;
    ball.vy = -ball.vy;
  } else if (previousX + RADIUS <= impact.x || previousX - RADIUS >= impact.x + impact.w) {
    ball.x = previousX;
    ball.vx = -ball.vx;
  } else {
    ball.x = previousX;
    ball.y = previousY;
    ball.vy = -ball.vy;
  }
  return { brick: impact, ball };
}

export function tick(state, input = {}) {
  if (state.phase !== 'ready' && state.phase !== 'playing') return;
  const x = Number.isFinite(input.targetX) ? input.targetX :
    state.paddleX + ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * 530 * STEP;
  state.paddleX = clamp(x, PADDLE_WIDTH / 2, WIDTH - PADDLE_WIDTH / 2);
  if (state.phase === 'ready') {
    state.balls[0].x = state.paddleX;
    return;
  }
  const bricks = state.bricks.filter((brick) => brick.alive)
    .sort((a, b) => orderImpacts({ brick: a, ball: { id: 0 } }, { brick: b, ball: { id: 0 } }));
  const impacts = state.balls.map((ball) => advanceBall(ball, state, bricks)).filter(Boolean);
  state.balls = state.balls.filter((ball) => ball.y - RADIUS <= HEIGHT);
  const multipliers = destroyImpactedBricks(state, impacts);

  if (bricks.every((brick) => !brick.alive)) {
    state.phase = state.level === LEVELS.length - 1 ? 'won' : 'level-clear';
  } else if (state.balls.length === 0) {
    state.lives -= 1;
    if (state.lives > 0) prepareServe(state);
    else state.phase = 'lost';
  } else {
    for (let i = 0; i < multipliers; i += 1) addMultiball(state);
  }
}

export const dimensions = { paddleY: PADDLE_Y, paddleWidth: PADDLE_WIDTH, ballRadius: RADIUS };
