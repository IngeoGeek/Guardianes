import {
  worlds,
  portal,
  currentQuest,
  isRealm,
  realmId,
  animals,
  tracks,
  seals,
  glyphs,
  codes,
  fights,
  challenges,
  migrate,
  isOpen,
  storeDoor,
  parking,
  vehicleNames,
  cargoStops,
  shopItems,
  dist2,
  wild,
} from './realms.js';
const angle = (p, x, z) => Math.atan2(p.x - x, p.z - z);
const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
const towards = (p, x, z) => {
  p.yaw = angle(p, x, z);
};
const near = (p, x, z, d = 2.4) => Math.hypot(p.x - x, p.z - z) < d;
const arrival = [0, 16.5];
export class Journey {
  constructor(g) {
    this.g = g;
    this.p = g.p;
    this.j = migrate(g.p);
    this.j.parking ??= parking.map((a) => a.slice());
    this.j.delivered ??= 0;
    this.reset();
  }
  reset() {
    this.manual = 0;
    this.play = null;
    this.vehicle = -1;
    this.follow = null;
    this.dash = 0;
    this.land = 0;
    this.jumpCount = 0;
    this.arrive = 0;
    this.warp = 0;
    this.vx = this.vz = 0;
    this.trophy = 0;
  }
  get id() {
    return realmId(this.p);
  }
  get q() {
    return currentQuest(this.p);
  }
  get active() {
    return isRealm(this.p);
  }
  get stage() {
    return this.j.progress[this.id];
  }
  get drive() {
    return this.vehicle >= 0;
  }
  get boss() {
    return this.play?.type === 'fight' ? this.play : null;
  }
  get racing() {
    return this.play?.type === 'ride';
  }
  get shot() {
    return this.boss || this.play?.type === 'dragon';
  }
  get message() {
    if (this.drive) return this.vehicle === 0 ? 'Moto · Paseo libre' : 'Carro · Paseo libre';
    if (this.p.area === 'shop') return 'Tienda de Lumaria';
    if (!this.active) return this.follow ? this.follow[2] : this.p.end ? 'Las siete dimensiones' : null;
    let q = this.q;
    if (!q) return this.j.cores === 7 ? 'Los siete núcleos' : 'Portal desbloqueado';
    if (q.kind === 'catch') return 'Nexorbs · ' + this.j.animals.length + '/10';
    if (this.boss)
      return this.boss.knight ? 'Torneo · ' + (this.boss.wave + 1) + '/7' : worlds[this.id].name + ' · Jefe';
    return q.version + ' · ' + q.label;
  }
  event(name, v) {
    this.g.emit(name, v);
  }
  save() {
    this.event('save');
  }
  fx(i) {
    this.event('fx', i);
  }
  msg(s) {
    this.event('msg', s);
  }
  flare(x, z, color = 0xffcf4b) {
    this.g.view.burst(x, 0.48, z, color, 1.8);
  }
  get target() {
    let { p, j, play: k, id, q } = this;
    if (p.area === 'shop') return [0, -2.6, 'Mostrador'];
    if (!this.active) {
      if (this.follow) return this.follow;
      if (this.drive) return [...cargoStops[j.delivered % 4], 'Baliza de reparto'];
      return p.end ? [...portal, 'Valle del meteorito'] : null;
    }
    if (k?.type === 'ride') return [...tracks[id][k.i].slice(0, 2), 'Aro ' + (k.i + 1)];
    if (this.boss) return [k.x, k.z, k.title];
    if (k?.type === 'lock') {
      const h = codes[id][k.i];
      return [...seals[h], glyphs[h]];
    }
    if (!q) return [0, -14, id === 6 && !j.homecoming ? 'La última puerta' : 'Portales'];
    if (q.kind === 'catch') {
      let alive = animals
        .map((a, i) => [...wild(i, p.time), a.name, i])
        .filter((a) => !j.animals.includes(a[3]));
      return alive.sort((a, b) => dist2(p, a) - dist2(p, b))[0].slice(0, 3);
    }
    return [q.x, q.z, q.label];
  }
  get prompt() {
    let { p, j, play: k, id, q } = this;
    if (p.area === 'shop')
      return p.z > 2.45 ? ['return', 'Salir a la calle'] : p.z < 0.25 ? ['buy', 'Ver productos'] : null;
    if (p.area === 'town') {
      if (this.drive) return ['leave', 'Bajar · ' + vehicleNames[this.vehicle]];
      if (dist2(p, storeDoor) < 2.25) return ['store', 'Entrar en la tienda'];
      const i = dist2(p, j.parking[1]) < dist2(p, j.parking[0]) ? 1 : 0;
      if (dist2(p, j.parking[i]) < 1.72) return ['mount', 'Subir · ' + vehicleNames[i], i];
      if (dist2(p, portal) < 2.27) return ['portal', p.end ? 'Ir al meteorito' : 'Examinar el portal'];
      return null;
    }
    if (!this.active) return null;
    if (this.boss) return k.charge === 5 ? ['burst', '¡Descarga!'] : null;
    if (k?.type === 'ride' || k?.type === 'dragon') return null;
    if (k?.type === 'lock') {
      let n = seals.findIndex((pos) => dist2(p, pos) < 2.19);
      return n >= 0 ? ['glyph', 'Encender ' + glyphs[n], n] : null;
    }
    if (q?.kind === 'catch') {
      let n = animals.findIndex((a, i) => !j.animals.includes(i) && dist2(p, wild(i, p.time)) < 2.53);
      return n >= 0 ? ['catch', 'Rescatar a ' + animals[n].name, n] : null;
    }
    if (!q)
      return near(p, 0, -14, 3)
        ? id === 6 && !j.homecoming
          ? ['homecoming', 'Elegir la puerta']
          : ['atlas', 'Viajar']
        : null;
    return near(p, q.x, q.z, q.kind === 'boss' || q.kind === 'knight' ? 5 : 2.6) ? ['task', q.action] : null;
  }
  moveTo(area) {
    if (this.play || this.g.trial || this.g.cinema) return false;
    if (area !== 'town' && !/^rift[0-6]$/.test(area)) return false;
    if (area !== 'town' && (!this.p.end || !isOpen(this.p, +area.slice(4)))) return false;
    if (area === 'rift1' && this.j.progress[0] === 8) this.j.progress[0] = 9;
    this.g.enter(area);
    return true;
  }
  spawn() {
    const p = this.p;
    if (this.active) {
      [p.x, p.z] = arrival;
      if (this.id === 1) p.z = 13.55;
      p.hp = 100;
      p.yaw = 0;
      this.arrive = 1.26;
    }
    if (p.area === 'shop') Object.assign(p, { x: 0, z: 2.1, yaw: 0 });
  }
  buy(i) {
    const { p, j } = this;
    if (p.area !== 'shop' || !shopItems[i]) return;
    const [name, cost] = shopItems[i];
    if ((i === 2 && j.amber) || (i === 3 && j.paint)) return this.msg('Ya lo tienes.');
    if (i === 1 && p.hp === 100) return this.msg('Ya tienes toda la salud.');
    if (p.money < cost) return this.msg('Reparte paquetes en moto o carro para ganar Elyx.');
    p.money -= cost;
    if (i === 0) p.food++;
    if (i === 1) p.hp = 100;
    if (i === 2) j.amber = true;
    if (i === 3) j.paint = true;
    this.fx(1);
    this.msg('Compraste ' + name);
    this.save();
  }
  use(h) {
    const [action, , i] = h,
      { p, j, g, q, id } = this;
    switch (action) {
      case 'return':
        g.enter('town');
        p.x = 9.5;
        p.z = 6.55;
        p.yaw = 0;
        g.trail.x = 10;
        g.trail.z = 6.65;
        this.save();
        break;
      case 'store':
        g.enter('shop');
        break;
      case 'mount':
        this.vehicle = i;
        this.follow = null;
        g.sniff();
        this.fx(2);
        this.msg('Sigue la baliza para repartir un paquete · +12 Elyx');
        break;
      case 'leave':
        if (
          dist2(p, j.parking[1 - this.vehicle]) < 2.65 ||
          dist2(p, storeDoor) < 2.6 ||
          dist2(p, portal) < 2.45
        ) {
          this.msg('Busca un espacio libre para estacionar.');
          break;
        }
        j.parking[this.vehicle] = [p.x, p.z];
        this.vehicle = -1;
        this.follow = null;
        this.save();
        this.fx(0);
        break;
      case 'portal':
        this.follow = null;
        if (p.end) this.moveTo('rift0');
        else this.msg('Reúne las tres pistas de Lumaria.');
        break;
      case 'atlas':
      case 'homecoming':
      case 'buy':
        this.event(action);
        break;
      case 'catch': {
        if (j.animals.includes(i)) break;
        j.animals.push(i);
        const [x, z] = wild(i, p.time);
        this.flare(x, z, 0x6ffff2);
        this.g.view.ray({ ...p, y: 0 }, [x, 0.62, z]);
        p.money += 2;
        p.xp += 18;
        this.fx(1);
        if (j.animals.length === 10) this.complete();
        else {
          this.msg(animals[i].name + ' está a salvo · ' + j.animals.length + '/10');
          this.save();
        }
        break;
      }
      case 'glyph': {
        let k = this.play;
        if (i === codes[id][k.i]) {
          this.fx(1);
          this.flare(...seals[i]);
          if (++k.i === 3) this.complete();
          else this.msg('Sigue con ' + glyphs[codes[id][k.i]]);
        } else {
          k.i = 0;
          this.msg('Se apagaron. Empieza por ' + glyphs[codes[id][0]]);
        }
        break;
      }
      case 'burst':
        this.strike(true);
        break;
      case 'task':
        if (q.kind === 'gate') {
          this.complete(true);
          this.moveTo('rift1');
          break;
        }
        if (['ride', 'lock', 'boss', 'dragon', 'knight', 'king'].includes(q.kind)) {
          this.event('brief', q.kind);
          break;
        }
        if (q.kind === 'shop') p.money = Math.max(0, p.money - 5);
        if (q.kind === 'craft') j.orbs = true;
        if (q.kind === 'evolve') j.evolved = true;
        if (q.kind === 'guild') j.guild = true;
        this.complete();
        break;
      default:
        return false;
    }
    return true;
  }
  complete(silent = false) {
    const { p, j, id, q } = this;
    if (!q) return;
    const won = q.kind === 'boss';
    this.play = null;
    j.progress[id]++;
    if (won) j.cores = Math.max(j.cores, id + 1);
    if (id === 1 && q.kind === 'lock') j.sword = true;
    const xp = won ? 450 : q.kind === 'knight' ? 340 : 110,
      money = won ? 55 : q.kind === 'shop' ? 0 : 14;
    p.xp += xp;
    p.money += money;
    p.hp = 100;
    this.g.player.y = this.g.player.vy = 0;
    this.g.player.attack = 0;
    this.flare(p.x, p.z);
    this.fx(5);
    this.save();
    if (!silent) this.event('chapter', { q, id, xp, money, won });
  }
  judgment(which) {
    if (!this.active || this.q?.kind !== 'king') return;
    if (which !== 1) return this.msg('Mira otra vez. La huella es de Solovino. ¿Quién usa una corona?');
    this.complete();
  }
  resolve(which) {
    if (this.j.cores !== 7 || this.j.homecoming) return;
    if (which !== 1) return this.msg('El perro de esa casa ladra al revés. Escucha a Solovino.');
    this.j.homecoming = true;
    this.p.xp += 707;
    this.fx(5);
    this.save();
    this.event('resolution');
  }
  start() {
    const { g, p, id, q } = this;
    if (!q || this.play || !this.active) return;
    const k = (this.play = { type: q.kind, i: 0, t: 0 });
    this.follow = null;
    g.guide = 0;
    g.player.pitch = g.player.y = g.player.vy = 0;
    if (q.kind === 'lock') {
      towards(p, ...seals[codes[id][0]]);
    } else if (q.kind === 'ride') {
      Object.assign(p, { x: 0, z: 14, yaw: 0 });
      k.left = id === 4 ? 8 : 55;
      k.flash = 2.4;
      k.steer = 0.5;
    } else if (q.kind === 'dragon') {
      k.hp = 3;
      this.g.player.attack = 0;
      p.z = -0.5;
      p.x = -11;
      p.yaw = 0;
    } else if (['boss', 'knight'].includes(q.kind)) {
      const knight = q.kind === 'knight';
      p.x = 0;
      p.z = 6;
      p.yaw = 0;
      p.hp = 100;
      let [title, move, a, b, hp] = fights[id];
      if (knight) hp = 6;
      Object.assign(k, {
        type: 'fight',
        wave: 0,
        knight,
        hp,
        max: hp,
        title: knight ? 'Caballero 1' : title,
        move,
        patterns: [a, b],
        x: 0,
        z: -4,
        next: 1.15,
        turn: 0,
        charge: 0,
        rescue: !!p.paw,
        shields: (this.j.amber ? 1 : 0) + (p.cards.includes(2) ? 1 : 0),
        hit: 0,
        guard: 0,
        death: 0,
        wind: null,
      });
    }
    g.player.face = p.yaw + Math.PI;
    g.trail.x = p.x + 1;
    g.trail.z = p.z + 0.5;
    this.fx(2);
  }
  abort() {
    this.play = null;
    this.g.player.y = this.g.player.vy = 0;
    this.p.hp = 100;
    this.g.player.attack = 0;
    this.save();
  }
  failed() {
    this.abort();
    this.event('defeat');
  }
  strike(ultimate = false) {
    const { p, g, play: k, id } = this;
    if (!k || !this.shot || k.death > 0) return;
    if (ultimate && k.charge !== 5) return;
    const dragon = k.type === 'dragon',
      x = dragon ? -11 : k.x,
      z = dragon ? -7 : k.z;
    g.player.face = Math.atan2(x - p.x, z - p.z);
    if (!near(p, x, z, g.aim ? 21 : 15.7) && !ultimate) {
      this.msg('Acércate o mantén la mira.');
      return;
    }
    let y = dragon ? 1.6 : k.knight ? 1.14 : 2.27;
    g.view.ray({ ...p, y: g.player.y }, [x, y, z]);
    k.hit = 0.18;
    if (dragon) {
      if (--k.hp <= 0) this.complete();
      return;
    }
    if (k.guard > 0 && !ultimate) return;
    if (ultimate) {
      k.charge = 0;
      this.flare(x, z, 0x82fffd);
      this.fx(5);
    } else k.charge = Math.min(5, k.charge + 1);
    k.hp = Math.max(0, k.hp - (ultimate ? (this.j.evolved ? 12 : 7) : this.j.sword ? 2 : 1));
    if (k.hp <= 0) {
      if (k.knight && k.wave < 6) {
        k.wave++;
        k.max = k.hp = 6 + 2 * k.wave;
        k.title = 'Caballero ' + (k.wave + 1);
        k.guard = 0.5;
        k.wind = null;
        k.next = 0.68;
        k.charge = 0;
        this.fx(1);
        this.flare(x, z);
        return;
      }
      k.wind = null;
      k.death = 1.18;
      this.flare(x, z);
      this.fx(6);
    }
  }
  damage() {
    const k = this.play;
    if (k.shields > 0) {
      k.shields--;
      this.fx(1);
      this.msg('El escudo ha bloqueado el golpe.');
      return;
    }
    this.p.hp = Math.max(0, this.p.hp - (k.knight ? 18 : 25));
    this.event('hurt');
    if (this.p.hp === 0 && k.rescue) {
      this.p.hp = 30;
      k.rescue = false;
      this.fx(3);
      this.msg('¡Solovino te salvó! · +30 de salud');
      return;
    }
    if (this.p.hp === 0) this.failed();
  }
  fightStep(dt) {
    const { g, p, id, play: k } = this;
    if (k.death > 0) {
      k.death -= dt;
      if (k.death <= 0) this.complete();
      return;
    }
    k.guard = Math.max(0, k.guard - dt);
    k.hit = Math.max(0, k.hit - dt);
    k.x = Math.sin(k.t * (k.knight ? 0.76 : 0.53) + k.wave) * (k.knight ? 5 : 3.25);
    k.z = -4 + Math.sin(k.t * 0.67) * 1.28;
    const distance = Math.hypot(p.x - k.x, p.z - k.z);
    if (distance > 14.9) {
      p.x = k.x + ((p.x - k.x) * 14.9) / distance;
      p.z = k.z + ((p.z - k.z) * 14.9) / distance;
    }
    if (!g.aim && near(p, k.x, k.z, 2.2)) {
      let a = angle(p, k.x, k.z);
      p.x = k.x + 2.21 * Math.sin(a);
      p.z = k.z + 2.21 * Math.cos(a);
    }
    k.next -= dt;
    if (!k.wind && k.next <= 0) {
      const kind = k.knight
        ? ['spot', 'beam', 'wave'][k.wave % 3]
        : id === 6
          ? ['spot', 'beam', 'wave', 'cross'][k.turn % 4]
          : k.patterns[k.turn % 2];
      const duration = (kind === 'wave' ? 1.49 : 1.58) - id * 0.047;
      k.wind = { x: p.x, z: p.z, kind, life: duration, duration };
      k.turn++;
      if (k.hp < k.max * 0.52 && k.turn % 2 === 0) k.guard = 0.59;
      this.fx(2);
    }
    if (k.wind) {
      let w = k.wind;
      w.life -= dt;
      if (w.life <= 0) {
        let hit =
          w.kind === 'wave'
            ? g.player.y < 0.43
            : w.kind === 'spot'
              ? near(p, w.x, w.z, 2.47)
              : Math.abs(p.x - w.x) < 1.66 || (w.kind === 'cross' && Math.abs(p.z - w.z) < 1.66);
        this.flare(w.x, w.z, 0xff3654);
        k.wind = null;
        k.next = k.hp > k.max * 0.52 ? 1.05 : 0.57;
        if (hit) this.damage();
      }
    }
  }

  step(dt) {
    let { p, j, g, play: k, id } = this;
    this.arrive = Math.max(0, this.arrive - dt);
    if (this.drive) {
      j.parking[this.vehicle] = [p.x, p.z];
      if (dist2(p, cargoStops[j.delivered % 4]) < 3) {
        j.delivered++;
        g.path = [];
        p.money += 12;
        p.xp += 25;
        this.fx(5);
        this.msg('Entrega ' + j.delivered + ' · +12 Elyx · +25 XP');
        this.save();
      }
    }
    if (!k) return;
    k.t += dt;
    if (this.boss) {
      this.fightStep(dt);
      return;
    }
    if (!this.racing) return;
    k.left -= dt;
    if (k.left <= 0) {
      this.failed();
      return;
    }
    if (id === 5) {
      k.flash -= dt;
      if (k.flash <= 0) {
        k.wind = { x: p.x, z: p.z, kind: 'spot', life: 1.42, duration: 1.42 };
        k.flash = 2.95;
      }
      if (k.wind && (k.wind.life -= dt) <= 0) {
        const { x, z } = k.wind;
        k.wind = null;
        this.flare(x, z, 0xff5922);
        if (near(p, x, z, 2.48) && g.player.y < 0.45) this.damage();
      }
      if (!this.play) return;
    }
    const [x, z, high] = tracks[id][k.i];
    if (near(p, x, z, 1.82) && (!high || g.player.y > 0.38)) {
      this.flare(x, z, 0x92fff2);
      this.fx(1);
      if (id === 4) k.left = 8;
      k.i++;
      k.steer = 0.53;
      if (k.i === tracks[id].length) {
        j.records[id] = Math.min(j.records[id] || 1000, k.t);
        this.complete();
      }
    }
  }
  steer(dt, input) {
    const { p, play: k } = this;
    if (input.turn) this.manual = 1.5;
    this.manual = Math.max(0, (this.manual || 0) - dt);
    if (this.manual) return;
    if (this.racing && k.steer > 0) {
      k.steer -= dt;
      if (Math.abs(input.dx) < 0.29 && input.dz <= 0)
        p.yaw += wrap(angle(p, ...tracks[this.id][k.i]) - p.yaw) * Math.min(1, dt * 13);
    }
    if (this.boss) p.yaw += wrap(angle(p, k.x, k.z) - p.yaw) * Math.min(1, dt * 4);
  }
  boost() {
    return this.drive ? (this.vehicle ? 2.07 : 1.76) : this.racing && this.id < 2 ? 1.42 : 1;
  }
  get status() {
    const k = this.play;
    if (!k) return '';
    if (k.type === 'ride')
      return (
        'Aro ' +
        (k.i + 1) +
        '/' +
        tracks[this.id].length +
        ' · ' +
        (this.id === 4 ? 'Aire ' : '') +
        Math.ceil(k.left) +
        ' s' +
        (tracks[this.id][k.i][2] ? ' · ¡Salta!' : '')
      );
    if (k.type === 'lock') return codes[this.id].map((v, i) => (i < k.i ? '✓' : glyphs[v])).join(' › ');
    if (k.type === 'dragon') return 'Cadenas · ' + k.hp + ' · Dispara';
    if (k.type === 'fight') {
      let w = k.wind;
      return k.death
        ? '¡Victoria!'
        : w
          ? w.kind === 'wave'
            ? w.life < 0.58
              ? '¡Salta YA!'
              : 'Prepárate para saltar'
            : w.kind === 'cross'
              ? 'Sal en diagonal'
              : w.kind === 'beam'
                ? 'Muévete de lado'
                : '¡Sal del círculo!'
          : k.guard > 0
            ? 'Escudo activo'
            : 'Pulso · ' + k.charge + '/5';
    }
    return '';
  }
}

// Solovino plots the shortest unobstructed path through the streets. Waypoints
// sit outside the player's collision radius, leaving room to turn on a phone.
export function streetPath(p, target, solid) {
  const from = [p.x, p.z];
  const blocked = ([x, z], [u, v]) => {
    for (const b of solid) {
      const w = b.w + 0.37,
        d = b.d + 0.37;
      if (Math.abs(b.x - x) < w && Math.abs(b.z - z) < d) continue;
      if (
        Math.max(x, u) < b.x - w ||
        Math.min(x, u) > b.x + w ||
        Math.max(z, v) < b.z - d ||
        Math.min(z, v) > b.z + d
      )
        continue;
      const dx = u - x || 1e-7,
        dz = v - z || 1e-7;
      const a = (b.x - x - w) / dx,
        c = (b.x - x + w) / dx,
        e = (b.z - z - d) / dz,
        f = (b.z - z + d) / dz;
      if (Math.max(Math.min(a, c), Math.min(e, f), 0) <= Math.min(Math.max(a, c), Math.max(e, f), 1))
        return true;
    }
    return false;
  };
  if (!blocked(from, target)) return [target];
  const nodes = [from, target];
  for (const b of solid) {
    if (Math.abs(b.x) > 40 || Math.abs(b.z) > 40) continue;
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const x = b.x + s * (b.w + 0.93),
          z = b.z + t * (b.d + 0.93);
        if (!solid.some((o) => Math.abs(o.x - x) < o.w + 0.54 && Math.abs(o.z - z) < o.d + 0.54))
          nodes.push([x, z]);
      }
  }
  const costs = nodes.map(() => Infinity),
    estimate = nodes.map(([x, z]) => Math.hypot(x - target[0], z - target[1]));
  const previous = [],
    visited = new Set();
  costs[0] = 0;
  while (visited.size < nodes.length) {
    let i = -1,
      best = Infinity;
    for (let k = 0; k < nodes.length; k++)
      if (!visited.has(k) && costs[k] + estimate[k] < best) {
        i = k;
        best = costs[k] + estimate[k];
      }
    if (i < 0) return [target];
    if (i === 1) break;
    visited.add(i);
    const [x, z] = nodes[i];
    for (let j = 1; j < nodes.length; j++) {
      if (visited.has(j)) continue;
      let next = costs[i] + Math.hypot(nodes[j][0] - x, nodes[j][1] - z);
      if (next < costs[j] && !blocked(nodes[i], nodes[j])) {
        previous[j] = i;
        costs[j] = next;
      }
    }
  }
  const path = [];
  for (let i = 1; i > 0; i = previous[i]) path.unshift(nodes[i]);
  return path;
}
