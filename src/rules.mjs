// Implementation. Expected results are maintained independently in tests/protected.
export const MULTIBALL_LIMIT = 201;
export const MULTIBALL_POINTS = 50;
export const multiplierTotal = (active) => Math.min(active * 3, MULTIBALL_LIMIT);

export function orderImpacts(a, b) {
  return a.brick.y - b.brick.y || a.brick.x - b.brick.x ||
    a.brick.id - b.brick.id || a.ball.id - b.ball.id;
}

export function destroyImpactedBricks(state, impacts) {
  let multipliers = 0;
  for (const { brick } of [...impacts].sort(orderImpacts)) {
    if (!brick.alive) continue;
    brick.hp -= 1;
    if (brick.hp > 0) continue;
    brick.alive = false;
    state.score += brick.kind === 'multiplier' ? MULTIBALL_POINTS : 10;
    if (brick.kind === 'multiplier') multipliers += 1;
  }
  return multipliers;
}
