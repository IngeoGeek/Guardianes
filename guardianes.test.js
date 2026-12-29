import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, dist } from './src/game.js';
import {
  fresh,
  newHero,
  rank,
  level,
  hoops,
  coins,
  chests,
  creatures,
  perks,
  chapters,
} from './src/data.js';
import { home, town } from './src/places.js';

// Use the actual level builders and collision boxes. Only the canvas paint calls are stubbed.
const pen = new Proxy({}, { get: () => () => pen, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen }) };
const rooms = { home: home().solid, town: town().solid };
const view = { opts: { sens: 1 }, room: (k) => rooms[k], burst() {}, ray() {} };
function fixture(p = fresh(newHero())) {
  const events = [],
    g = new Game(p, view, (...e) => events.push(e));
  const step = (time, axes = {}) => {
    for (let i = 0; i < Math.round(time * 60); i++)
      g.update(1 / 60, { dx: 0, dz: 0, turn: 0, pitch: 0, ...axes });
  };
  return { g, p, events, step };
}
test('La puerta comunica la casa con la plaza en ambos sentidos', () => {
  const { g, p, step } = fixture();
  g.sniff();
  step(1.85, { dz: -1 });
  assert.equal(g.prompt[0], 'door');
  g.use();
  assert.equal(p.area, 'town');
  step(0.47, { dz: 1 });
  assert.equal(g.prompt[0], 'door');
  g.use();
  assert.equal(p.area, 'home');
});
test('Solovino devuelve la pelota al tapete. La insignia se concede una sola vez', () => {
  const { g, p, step } = fixture();
  p.x = -3;
  p.z = -1;
  for (let n = 0; n < 2; n++) {
    assert.equal(g.prompt[0], 'ball');
    g.use();
    step(0.9);
    assert.ok(g.ball.x > 0);
    step(3.4);
    assert.equal(g.ball.x, -3.36);
    assert.ok(p.paw);
    assert.equal(p.xp, 80);
  }
});
test('El mundo permite alcanzar las 24 monedas y los tres cofres', () => {
  const { g, p } = fixture();
  g.enter('town');
  // Flood-fill from home in 25 cm steps with the same player radius as in Game.
  const valid = (x, z) =>
    Math.abs(x) <= 22.389 &&
    Math.abs(z) <= 22.389 &&
    !g.solid.some((b) => Math.abs(x - b.x) < b.w + 0.291 && Math.abs(z - b.z) < b.d + 0.291);
  const queue = [[0, 13.5]],
    seen = new Set(['0,13.5']);
  for (const [x, z] of queue)
    for (const [a, b] of [
      [0.25, 0],
      [-0.25, 0],
      [0, 0.25],
      [0, -0.25],
    ]) {
      const key = [x + a, z + b].join(',');
      if (!seen.has(key) && valid(x + a, z + b)) {
        queue.push([x + a, z + b]);
        seen.add(key);
      }
    }
  for (let [x, z] of [...coins, ...chests, ...hoops])
    assert.ok(
      valid(x, z) && seen.has([x, z].map((v) => Math.round(v * 4) / 4).join(',')),
      [x, z].join(',')
    );
  for (let i = 0; i < chests.length; i++) {
    [p.x, p.z] = chests[i];
    g.use();
    assert.equal(p.chests.length, i + 1);
    g.use();
    assert.equal(p.chests.length, i + 1);
  }
  assert.ok(p.cards.includes(2));
});
test('El cronómetro falla, permite reintentar y registra una carrera con dos saltos', () => {
  const { g, p, step, events } = fixture();
  g.enter('town');
  g.begin(1);
  step(39);
  assert.ok(events.some((e) => e[0] === 'fail'));
  assert.equal(p.hp, 100);
  assert.deepEqual(p.done, []);
  for (let fast of [false, true]) {
    g.begin(1);
    for (let i = 0; i < 38 * 60 && g.trial; i++) {
      const [x, z, high] = hoops[g.trial.step];
      if (high && dist(p, x, z) < (fast ? 3.25 : 2.48)) g.jump();
      step(1 / 60, { dz: -1, fast });
    }
    assert.ok(!g.trial);
    assert.deepEqual(p.done, [1]);
    assert.ok(p.record < 10);
  }
  assert.deepEqual(p.cards, [1]);
  assert.ok(p.record < 5);
});
test('Las sombras dejan una advertencia, el hielo bloquea una vez y el pan cura', () => {
  const { g, p, step } = fixture();
  g.enter('town');
  p.cards.push(2);
  g.begin(2);
  step(2.5);
  assert.ok(g.trial.mark);
  step(1.3);
  assert.equal(p.hp, 100);
  assert.equal(g.trial.shield, false);
  step(3);
  assert.equal(p.hp, 75);
  p.hp = 15;
  g.food();
  assert.equal(p.hp, 55);
  p.cards.push(4);
  g.food();
  assert.equal(p.hp, 100);
  assert.equal(p.food, 0);
  step(13);
  assert.ok(!g.trial);
  assert.equal(p.hp, 100);
});
test('Con las tres pistas se guarda el final y se puede seguir explorando', () => {
  const { g, p, step } = fixture();
  g.enter('town');
  g.begin(0);
  g.finish(0);
  g.begin(1);
  g.trial.time = 22;
  g.finish(1);
  g.begin(2);
  p.x = 11;
  p.z = -3;
  for (let i = 0; i < 10; i++) {
    g.shoot();
    step(0.35);
  }
  assert.equal(g.trial, null);
  assert.deepEqual(p.done, [0, 1, 2]);
  g.cinema = 0.001;
  step(9);
  const xp = p.xp;
  g.skipFilm();
  assert.equal(p.xp, xp);
  const copy = fixture(JSON.parse(JSON.stringify(p)));
  assert.ok(copy.p.end);
  assert.deepEqual(copy.p.cards, [3, 1, 5, 0]);
  assert.equal(copy.g.track, -1);
  assert.equal(copy.p.record, 22);
});
test('Umbrales del códice y cinco temporadas', () => {
  assert.equal(chapters.length, 5);
  assert.ok(chapters.every((c) => c[1].split('|').length === 10));
  assert.equal(creatures.length, 6);
  assert.equal(perks.length, 6);
  assert.equal(rank({ xp: 999 })[0], 'F');
  assert.equal(rank({ xp: 1000 })[0], 'E');
  assert.equal(level({ xp: 99999 }), 200);
  assert.equal(rank({ xp: 19900 })[0], 'SSS');
});
