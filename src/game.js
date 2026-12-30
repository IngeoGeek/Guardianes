import { neighbors, coins, chests, shades, hoops, exit, gate } from "./data.js";
import { cityLimit, shops, shopExit } from "./metropolis.js";
import { Journey, streetPath } from "./journey.js";
export const dist = (p, x, z) => Math.hypot(x - p.x, z - p.z);
export const clamp = (a, min, max) => Math.max(min, Math.min(max, a));
export const turn = (a, b, t) =>
  a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, t);
export const next = (p) => neighbors.findIndex((n, i) => !p.done.includes(i));
// Recover corrupted or old saved positions without changing mission progress.
export function walkable(x,z,solid,area,pad=.34) {
  const xlim=area==="shop"?7.087:cityLimit, zlim=area==="shop"?5.354:cityLimit;
  return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<=xlim&&Math.abs(z)<=zlim&&
    !solid.some(b=>Math.abs(x-b.x)<b.w+pad&&Math.abs(z-b.z)<b.d+pad);
}
function safeArrival(p,solid,road) {
  if(!["town","shop"].includes(p.area)||walkable(p.x,p.z,solid,p.area,0.291))return false;
  if(p.area==="shop"){
    Object.assign(p,{x:0,z:2.1,yaw:0});return true;
  }
  // Prior versions saved the market exit inside its building. Prefer its sidewalk.
  const i=road.j.shopIndex,door=shops[i]?.pos;
  if(door&&dist(p,...door)<6){
    const a=shopExit(i);if(walkable(a.x,a.z,solid,p.area)){Object.assign(p,a);return true}
  }
  const ox=Number.isFinite(p.x)?clamp(p.x,-cityLimit,cityLimit):0;
  const oz=Number.isFinite(p.z)?clamp(p.z,-cityLimit,cityLimit):13.411;
  for(let r=.5;r<=25;r+=.5)for(let n=0;n<24;n++){
    const a=n*Math.PI/12,x=ox+r*Math.cos(a),z=oz+r*Math.sin(a);
    if(walkable(x,z,solid,p.area)){Object.assign(p,{x,z});return true}
  }
  Object.assign(p,{x:0,z:13.411,yaw:0});return true;
}
function step(p, dx, dz, solid, home, pad = 0.291) {
  for (let k of ["x", "z"]) {
    let limit = home
      ? k === "x"
        ? 7.087
        : 5.354
      : p.area === "town"
        ? cityLimit
        : 19.2;
    let old = p[k];
    p[k] = clamp(p[k] + (k === "x" ? dx : dz), -limit, limit);
    for (let b of solid) {
      if (Math.abs(p.x - b.x) < b.w + pad && Math.abs(p.z - b.z) < b.d + pad) {
        p[k] = old;
        break;
      }
    }
  }
}
export class Game {
  constructor(p, view, emit) {
    this.p = p;
    this.view = view;
    this.emit = emit;
    this.cinema = 0;
    this.trial = null;
    this.player = { speed: 0, pitch: 0, face: Math.PI, y: 0, vy: 0, attack: 0 };
    this.trail = { x: p.x + 1, z: p.z - 0.53, face: Math.PI, speed: 0 };
    this.nearby = neighbors.map((n) => ({
      x: n.x,
      z: n.z,
      face: Math.PI,
      speed: 0,
    }));
    this.track = next(p);
    this.timer = 0;
    this.guide = 0;
    this.slot = 0;
    this.road = new Journey(this);
    this.enter(p.area, false);
  }
  enter(area, relocate = true, arrival = null) {
    this.path = [];
    const p = this.p,
      h = area === "home";
    this.road.reset();
    p.area = area;
    this.solid = this.view.room(area);
    if (relocate) {
      p.x = 0;
      p.z = h ? -4.013 : 13.411;
      p.yaw = h ? Math.PI : 0;
      this.road.spawn();
    }
    if(arrival)Object.assign(p,arrival);
    const recovered=safeArrival(p,this.solid,this.road);
    if(!Number.isFinite(p.yaw))p.yaw=0;
    this.player.speed=0;this.player.attack=0;
    this.player.face = p.yaw + Math.PI;
    this.player.y = 0;
    this.player.vy = 0;
    this.player.pitch = 0;
    Object.assign(this.trail, {
      x: p.x + 0.988,
      z: p.z + (h ? 0.56 : -0.56),
      speed: 0,
    });
    this.guide = 0;
    this.aim = false;
    this.fetchTime = 0;
    this.ball = { x: -3.36, y: 0.27, z: -2.62 };
    if (relocate) this.emit("entered");
    else if(recovered)this.recovered=true;
  }
  get target() {
    const { p, trial: q } = this;
    if (q?.id === 1)
      return [...hoops[q.step].slice(0, 2), "Aro " + (q.step + 1)];
    if (q?.id === 2) {
      let en = this.enemy();
      return en ? [...en, "Sombra"] : null;
    }
    if (p.area === "home") return [...exit, "Salir a Lumaria"];
    if (!q && this.road.target) return this.road.target;
    if (this.track >= 0) {
      const n = this.nearby[this.track];
      return [n.x, n.z, neighbors[this.track].name];
    }
    const i = chests.findIndex((_, j) => !p.chests.includes(j));
    if (i !== -1) return [...chests[i], "Cofre"];
    if (!p.cards.includes(4)) return [0, 0, "Fuente"];
    let coin = coins.find((_, j) => !p.coins.includes(j));
    if (coin) return [...coin, "Elyx"];
    return [...gate, "Volver a casa"];
  }
  get prompt() {
    if (this.trial || this.cinema) return null;
    const { p } = this;
    if (p.area === "home") {
      if (dist(p, ...exit) < 2.057) return ["door", "Salir a Lumaria"];
      if (!this.fetchTime && dist(p, -3.36, -2.62) < 2.21)
        return ["ball", "Lanzar la pelota"];
      if (dist(p, 4.42, -4.77) < 2.448 && !p.pantry)
        return ["food", "Recoger dos panes"];
      if (dist(p, -5.14, 2.58) < 2.13 && p.hp < 100)
        return ["rest", "Descansar"];
      return null;
    }
    const road = this.road.prompt;
    if (road || p.area !== "town") return road;
    for (let [i, n] of this.nearby.entries())
      if (dist(p, n.x, n.z) < 2.53)
        return ["npc", "Hablar con " + neighbors[i].name, i];
    for (let [i, c] of chests.entries())
      if (!p.chests.includes(i) && dist(p, ...c) < 2.03)
        return ["chest", "Abrir cofre", i];
    if (dist(p, 0, 0) < 3.491 && !p.cards.includes(4))
      return ["water", "Mirar la fuente"];
    if (dist(p, ...gate) < 2.08) return ["door", "Entrar en casa"];
    if (dist(p, -14.4, 2.3) < 3.21) return ["market", "Pan · 5 Elyx"];
    return null;
  }
  use(jump = false) {
    const { p } = this,
      h = this.prompt;
    if (!h) {
      if (jump) this.jump();
      return;
    }
    this.path = [];
    if (this.road.use(h)) return;
    const [act, , i] = h;
    if (act === "ball") {
      this.fetchTime = 0.001;
      this.emit("fx", 3);
      this.guide = 0;
      return;
    }
    if (act === "door") {
      this.enter(p.area === "home" ? "town" : "home");
      return;
    }
    if (act === "npc") {
      this.emit("talk", i);
      return;
    }
    let msg;
    if (act === "rest") {
      p.hp = 100;
      msg = "Descansaste. Salud completa.";
    }
    if (act === "market") {
      if (p.money < 5) {
        this.emit("msg", "Necesitas 5 Elyx");
        return;
      }
      p.money -= 5;
      p.food++;
      msg = "Compraste un pan";
    }
    if (act === "food") {
      p.pantry = true;
      p.food += 2;
      msg = "Dos panes en tu mochila";
    }
    if (act === "water") {
      p.money += 10;
      this.card(4);
      return;
    }
    if (act === "chest") {
      p.chests.push(i);
      p.food++;
      p.xp += 60;
      p.money += 20;
      if (i === 0) {
        this.card(2);
        return;
      }
      msg = "Cofre · 20 Elyx, 60 XP y un pan";
    }
    this.view.burst(p.x, 0.21, p.z);
    this.emit("fx", 5);
    this.emit("msg", msg);
    this.emit("save");
  }
  card(i) {
    const p = this.p;
    if (p.cards.includes(i)) return;
    p.cards.push(i);
    p.xp += 75;
    this.view.burst(p.x, 0.2, p.z, 0xeab7ff);
    this.emit("fx", 5);
    this.emit("save");
    this.emit("card", i);
  }
  food() {
    let p = this.p;
    if (p.hp === 100 || !p.food) {
      this.emit(
        "msg",
        !p.food ? "Busca pan en el mercado." : "Ya tienes la salud completa.",
      );
      return;
    }
    const life = Math.min(100 - p.hp, p.cards.includes(4) ? 60 : 40);
    p.food--;
    p.hp += life;
    this.emit("msg", "Has comido pan · +" + life + " de salud");
    this.emit("fx", 1);
    this.emit("save");
  }
  jump() {
    if (this.player.y > 0.01 || this.player.vy > 0) {
      if (this.road.j.progress[0] < 2 || this.road.jumpCount >= 2) return;
      this.view.burst(this.p.x, this.player.y, this.p.z, 0x52dffa);
    }
    this.road.jumpCount++;
    this.player.vy = 7.364;
    this.emit("fx", 2);
  }
  // Solovino retrieves the ball and takes it back to his rug.
  fetch(dt) {
    let d = this.trail,
      b = this.ball,
      u = (this.fetchTime += dt),
      k = Math.min(1, u / 1.08);
    // A bouncing throw, then two short paths in the open area of the living room.
    if (u <= 1.46) {
      b.x = -3.36 + 5.11 * k;
      b.y = 0.27 + Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 1.84;
      b.z = -2.62 + k * 1.28;
    }
    if (u > 1.46 && u < 3.04) {
      let a = (u - 1.46) / 1.58;
      b.x = 1.75 - 5.11 * a;
      b.y = 0.43 + Math.abs(Math.sin(13 * u)) * 0.068;
      b.z = -1.34 - 1.28 * a;
    }
    if (u >= 3.04) Object.assign(b, { x: -3.36, z: -2.62, y: 0.27 });
    let tx = u < 1.46 ? 1.28 : b.x + 0.58,
      tz = u < 1.46 ? -1.34 : b.z + 0.08;
    let delta = Math.hypot(tx - d.x, tz - d.z),
      f = Math.min(1, (dt * 6.85) / Math.max(0.01, delta));
    d.x += (tx - d.x) * f;
    d.z += (tz - d.z) * f;
    d.face = turn(d.face, Math.atan2(b.x - d.x, b.z - d.z), dt * 17);
    d.speed = u > 3.34 ? 0 : 1;
    if (u > 4.12) {
      this.fetchTime = 0;
      this.emit("fx", 3);
      if (!this.p.paw) {
        this.p.paw = true;
        this.p.xp += 80;
        this.view.burst(-3.36, 0.34, -2.62);
        this.emit("save");
        this.emit("msg", "¡Carta de Solovino! Huella de oro · +80 XP");
      } else this.emit("msg", "¡Otra vez al tapete!");
    }
  }
  enemy() {
    let t = this.trial;
    if (t?.id !== 2) return null;
    return shades
      .filter((_, i) => t.hp[i] > 0)
      .sort((a, b) => dist(this.p, ...a) - dist(this.p, ...b))[0];
  }
  shoot() {
    const { p, player } = this;
    if (
      player.attack > 0 ||
      p.area === "home" ||
      p.area === "shop" ||
      this.road.drive
    )
      return;
    player.attack = p.cards.includes(5) ? 0.22 : 0.33;
    this.emit("fx", 4);
    if (this.road.shot) {
      this.road.strike();
      return;
    }
    let where = this.enemy();
    if (where && dist(p, ...where) < (this.aim ? 9.7 : 6.49)) {
      const i = shades.indexOf(where);
      player.face = Math.atan2(where[0] - p.x, where[1] - p.z);
      this.view.ray({ ...p, y: player.y }, [where[0], 1.1, where[1]]);
      this.trial.hp[i]--;
      if (this.trial.hp.every((h) => h <= 0)) this.finish(2);
    } else {
      player.face = p.yaw + Math.PI;
      this.view.ray({ ...p, y: player.y }, [
        p.x - Math.sin(p.yaw) * 4.7,
        1 + player.y,
        p.z - Math.cos(p.yaw) * 4.7,
      ]);
      if (where) this.emit("msg", "Acércate al círculo de sombras");
    }
  }
  sniff() {
    this.guide = 9;
    if (this.trial) this.trial.steer = 0;
    this.emit("fx", 3);
    const goal = this.target,
      name = goal[2];
    this.path =
      this.p.area === "town" && !this.trial
        ? streetPath(this.p, goal, this.solid)
        : [];
    if (this.path.length) {
      let length=0,from=[this.p.x,this.p.z];
      for(const to of this.path){length+=Math.hypot(to[0]-from[0],to[1]-from[1]);from=to;}
      this.guide=Math.max(85,Math.ceil(length/3.5)+35);
      this.road.manual = 0;
    }
    const [x, z] = this.path[0] || goal;
    this.p.yaw = Math.atan2(this.p.x - x, this.p.z - z);
    this.player.pitch = 0;
    this.emit("msg", `Solovino sigue la pista · ${name}`);
  }
  begin(id) {
    this.trial = {
      id,
      step: 0,
      time: 0,
      shield: this.p.cards.includes(2),
      hp: [2, 2, 2, 2, 2],
      next: 2,
      mark: null,
    };
    this.guide = 0;
    this.player.pitch = 0;
    this.player.y = this.player.vy = 0;
    if (id === 1)
      Object.assign(this.p, {
        x: -10.42,
        z: 0.04,
        yaw: Math.atan2(-3.62, -1.16),
      });
    if (id === 2) Object.assign(this.p, { x: 11.5, z: 1.57, yaw: 0 });
    this.player.face = this.p.yaw + Math.PI;
    this.trail.x = this.p.x + 0.51;
    this.trail.z = this.p.z - 0.5;
    this.emit("begin", id);
  }
  finish(i) {
    const p = this.p;
    let record = false,
      first = !p.done.includes(i);
    if (i === 1 && (!p.record || p.record > this.trial.time)) {
      p.record = this.trial.time;
      record = true;
    }
    if (first) {
      p.done.push(i);
      p.xp += 210;
      p.money += 25;
      if (!p.cards.includes(neighbors[i].card)) p.cards.push(neighbors[i].card);
    } else {
      p.xp += 15;
      p.money += 3;
    }
    this.track = next(p);
    this.trial = null;
    this.aim = false;
    this.emit("save");
    this.emit("fx", 5);
    this.view.burst(p.x, 0.34, p.z, 0xffde64, 1.89);
    this.emit("win", { i, record, first });
  }
  lose() {
    const n = this.trial.id;
    this.trial = null;
    this.p.hp = 100;
    this.aim = false;
    this.emit("fail", n);
  }
  skipFilm() {
    if (this.p.end) return;
    this.cinema = 0;
    this.p.end = true;
    this.p.xp += 145;
    if (!this.p.cards.includes(0)) this.p.cards.push(0);
    this.emit("save");
    this.emit("ending");
  }
  update(dt, input) {
    let { p, player: a, trial: q, trail: d } = this;
    if (this.cinema) {
      const old = this.cinema;
      this.cinema += dt;
      if (old < 3.405 && this.cinema >= 3.405) this.emit("fx", 6);
      if (this.cinema >= 8.68) this.skipFilm();
      return;
    }
    p.time += dt;
    this.timer += dt;
    this.guide -= dt;
    this.aim = input.aim;
    if (this.timer >= 2) {
      this.timer = 0;
      this.emit("save");
    }
    if (this.path.length) {
      if (
        this.guide <= 0 ||
        this.road.manual > 0 ||
        input.turn ||
        Math.abs(input.dx) > 0.37 ||
        input.dz > 0 ||
        q
      )
        this.path = [];
      else {
        const [tx, tz] = this.path[0];
        if (dist(p, tx, tz) < (this.path.length === 1 ? 1.28 : 0.64))
          this.path.shift();
        if (this.path.length)
          p.yaw = turn(
            p.yaw,
            Math.atan2(p.x - this.path[0][0], p.z - this.path[0][1]),
            dt * 19,
          );
      }
    }
    this.road.steer(dt, input);
    p.yaw += input.turn * dt * this.view.opts.sens;
    if (q?.steer > 0) {
      if (input.turn || Math.abs(input.dx) > 0.28 || input.dz > 0) q.steer = 0;
      else {
        const [x, z] = hoops[q.step];
        p.yaw = turn(p.yaw, Math.atan2(p.x - x, p.z - z), dt * 14);
        q.steer -= dt;
      }
    }
    a.pitch = clamp(a.pitch + input.pitch * dt, -0.3, 0.59);
    a.attack = Math.max(0, a.attack - dt);
    let home = p.area === "home" || p.area === "shop",
      cs = Math.cos(p.yaw),
      sn = Math.sin(p.yaw),
      x = input.dx * cs + input.dz * sn,
      z = input.dz * cs - input.dx * sn;
    let mag = Math.hypot(x, z),
      speed =
        ((home
          ? 3.95
          : this.aim
            ? 3.2
            : input.fast
              ? 7.14 * (p.cards.includes(1) ? 1.2 : 1)
              : 4.66) *
          dt *
          this.road.boost()) /
        Math.max(1, mag);
    a.speed = Math.min(mag, 1) * (input.fast ? 1 : 0.764);
    if (this.road.id === 3 && this.road.active) {
      let k = Math.min(1, dt * 5);
      this.road.vx += (x - this.road.vx) * k;
      this.road.vz += (z - this.road.vz) * k;
      x = this.road.vx;
      z = this.road.vz;
      mag = Math.hypot(x, z);
    }
    if (mag > 0.053) {
      a.face = turn(a.face, Math.atan2(x, z), dt * 18);
      step(p, x * speed, z * speed, this.solid, home);
    }
    a.vy -=
      (this.road.active && [2, 4].includes(this.road.id) ? 9.48 : 18.71) * dt;
    a.y = Math.max(0, a.y + a.vy * dt);
    if (a.y === 0) {
      a.vy = 0;
      this.road.jumpCount = 0;
    }
    if (p.area === "town") {
      this.nearby.forEach((c, i) => {
        const n = neighbors[i],
          close = dist(p, c.x, c.z) < 3.03;
        if (close) {
          c.face = turn(c.face, Math.atan2(p.x - c.x, p.z - c.z), dt * 8);
          c.speed = 0;
        } else {
          let u = p.time * 0.564 + i,
            tx = n.x + 0.691 * Math.sin(u),
            tz = n.z + 0.526 * Math.cos(u);
          let dx = tx - c.x,
            dz = tz - c.z,
            f = Math.hypot(dx, dz);
          c.speed = Math.min(1, f * 4) * 0.53;
          if (f > 0.008) c.face = turn(c.face, Math.atan2(dx, dz), dt * 3.85);
          c.x += dx * Math.min(1, dt * 2.8);
          c.z += dz * Math.min(1, dt * 2.8);
        }
      });
      coins.forEach(([x, z], i) => {
        if (
          !p.coins.includes(i) &&
          dist(p, x, z) < (p.cards.includes(3) ? 2.5 : 1.01)
        ) {
          p.coins.push(i);
          p.money += 3;
          p.xp += 12;
          this.view.burst(x, 0.18, z);
          this.emit("fx", 1);
          this.emit("money");
          this.emit("save");
        }
      });
    }
    let tx = p.x + cs * 0.93 + sn * 0.715,
      tz = p.z - sn * 0.93 + cs * 0.715;
    if (this.guide > 0 && this.target) {
      let [gx, gz] = this.path[0] || this.target,
        k = Math.min(1, 3.185 / Math.max(0.001, dist(p, gx, gz)));
      tx = p.x + (gx - p.x) * k;
      tz = p.z + (gz - p.z) * k;
    }
    let dd = dist(d, tx, tz);
    d.speed = Math.min(1, dd * 1.68);
    if (this.fetchTime === 0 && dd > 0.085) {
      let speed = Math.min((dt * 8.58) / dd, dt * 5.3, 1);
      d.face = turn(d.face, Math.atan2(tx - d.x, tz - d.z), dt * 10);
      d.area = p.area;
      step(d, (tx - d.x) * speed, (tz - d.z) * speed, this.solid, home, 0.19);
    } else if (!this.fetchTime) d.face = turn(d.face, a.face, dt * 4);
    if (!this.fetchTime && dist(d, p.x, p.z) > 4.411) {
      d.x = p.x;
      d.z = p.z;
    }
    if (home && this.fetchTime > 0) this.fetch(dt);
    this.road.step(dt);
    if (!q) return;
    q.time += dt;
    if (q.id === 1) {
      let [rx, rz, high] = hoops[q.step];
      if (dist(p, rx, rz) < 1.237 && (!high || a.y > 0.414)) {
        this.emit("fx", 1);
        this.view.burst(rx, 0.31, rz, 0xfed53e, 1.788);
        q.step++;
        q.steer = 0.42;
        if (q.step === hoops.length) {
          this.finish(1);
          return;
        }
      }
      if (q.time > 38) {
        this.lose();
        return;
      }
    }
    if (q.id === 2) {
      q.next -= dt;
      if (q.next < 0) {
        q.next = 2.78;
        q.mark = { x: p.x, z: p.z, ttl: 1.52 };
      }
      if (q.mark) {
        q.mark.ttl -= dt;
        if (q.mark.ttl < 0) {
          const { x, z } = q.mark;
          this.view.burst(x, 0.007, z, 0xff3263, 2.14);
          q.mark = null;
          if (dist(p, x, z) < 1.83 && a.y < 0.781) {
            if (q.shield) {
              q.shield = false;
              this.view.burst(p.x, 0.86, p.z, 0x9cfeff, 1.8);
              this.emit("msg", "¡Crywolf bloqueó el golpe!");
              this.emit("fx", 1);
              return;
            }
            p.hp = Math.max(0, p.hp - 25);
            this.emit("hurt");
            if (!p.hp) {
              this.lose();
              return;
            }
          }
        }
      }
    }
  }
}
