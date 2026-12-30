import {
  cityLimit,
  portalSquare,
  portalSites,
  labDoor,
  shops,
  shopExit,
} from "./metropolis.js";
import {
  worlds,
  quests,
  endings,
  epilogue,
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
} from "./realms.js";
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
    if(!shops[this.j.shopIndex])this.j.shopIndex=0;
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
    return this.play?.type === "fight" ? this.play : null;
  }
  get racing() {
    return this.play?.type === "ride";
  }
  get shot() {
    return this.boss || this.play?.type === "dragon";
  }
  get message() {
    if (this.drive)
      return this.follow?.[2] || (this.vehicle === 0 ? "Moto · Paseo libre" : "Carro · Paseo libre");
    if (this.p.area === "shop")
      return shops[this.j.shopIndex]?.name || "Mercado Elyx";
    if(this.p.area==="town"&&this.j.homecoming&&epilogue[this.j.post]&&!this.follow)return "Epílogo · "+epilogue[this.j.post].name;
    if (!this.active)
      return this.follow
        ? this.follow[2]
        : this.p.end
          ? this.j.progress[0] >= 6 && this.j.progress[0] < 8
            ? "1.8 · Laboratorio secreto"
            : this.j.cores
              ? "Los siete portales"
              : "1.2 · Valle del meteorito"
          : null;
    let q = this.q;
    if (!q)
      return this.j.cores === 7 ? "Los siete núcleos" : "Portal desbloqueado";
    if (q.kind === "catch") return "Nexorbs · " + this.j.animals.length + "/10";
    if (this.boss)
      return this.boss.knight
        ? "Torneo · " + (this.boss.wave + 1) + "/7"
        : this.boss.raid ? "Invasión · "+(this.boss.wave+1)+"/3" : worlds[this.id].name + " · Jefe";
    return q.version + " · " + q.label;
  }
  event(name, v) {
    this.g.emit(name, v);
  }
  save() {
    this.event("save");
  }
  fx(i) {
    this.event("fx", i);
  }
  msg(s) {
    this.event("msg", s);
  }
  flare(x, z, color = 0xffcf4b) {
    this.g.view.burst(x, 0.48, z, color, 1.8);
  }
  get target() {
    let { p, j, play: k, id, q } = this;
    if (p.area === "shop") return p.z>2.45?[0,4.5,"Salida a la calle"]:[0,-1.5,"Mostrador"];
    if (!this.active) {
      if (this.follow) return this.follow;
      if (this.drive)
        return [
          ...cargoStops[j.delivered % cargoStops.length],
          "Baliza de reparto",
        ];
      if(p.area==="town"&&j.homecoming&&epilogue[j.post])return [...epilogue[j.post].pos,epilogue[j.post].name];
      if (p.end && j.progress[0] >= 6 && j.progress[0] < 8)
        return [...labDoor, "Laboratorio secreto"];
      return p.end
        ? [
            ...(j.cores ? portalSquare : portal),
            j.cores ? "Plaza de los siete portales" : "Valle del meteorito",
          ]
        : null;
    }
    if (p.area === "rift0" && this.stage >= 6 && this.stage <= 8)
      return [
        0,
        -14,
        this.stage === 8 ? "Portal de regreso" : "Regresar a Lumaria",
      ];
    if (p.area === "lab" && this.stage >= 8)
      return [0, 16.5, "Salida a Lumaria"];
    if (q?.kind === "collect") {
      const n = Math.min(q.items.length-1,j.collect[q.version] || 0),
        a = q.items[n];
      return [a[1], a[2], a[0]];
    }
    if (k?.type === "ride")
      return [...tracks[id][k.i].slice(0, 2), "Aro " + (k.i + 1)];
    if (this.boss) return [k.x, k.z, k.title];
    if (k?.type === "lock") {
      const h = codes[id][k.i];
      return [...seals[h], glyphs[h]];
    }
    if (!q)
      return [
        0,
        -14,
        id === 6 && !j.homecoming ? "La última puerta" : "Portales",
      ];
    if (q.kind === "catch") {
      let alive = animals
        .map((a, i) => [...wild(i, p.time), a.name, i])
        .filter((a) => !j.animals.includes(a[3]));
      return alive.sort((a, b) => dist2(p, a) - dist2(p, b))[0]?.slice(0,3) || [0,0,"Rescates completados"];
    }
    return [q.x, q.z, q.label];
  }
  get prompt() {
    let { p, j, play: k, id, q } = this;
    if (p.area === "shop")
      return p.z > 2.45
        ? ["return", "Salir a la calle"]
        : p.z < 0.25
          ? ["buy", "Ver productos"]
          : null;
    if (p.area === "town") {
      if (this.drive) return ["leave", "Bajar · " + vehicleNames[this.vehicle]];
      const post=epilogue[j.post];
      if(j.homecoming&&post&&dist2(p,post.pos)<2.45)return ["post",post.action];
      let si = shops.findIndex((s) => dist2(p, s.pos) < 2.25);
      if (si >= 0) return ["store", "Entrar · " + shops[si].name, si];
      if (dist2(p, labDoor) < 3)
        return [
          "labdoor",
          j.progress[0] >= 6
            ? "Entrar al laboratorio"
            : "Examinar puerta sellada",
        ];
      const pi = portalSites.findIndex((s) => dist2(p, s) < 2.7);
      if (pi >= 0)
        return [
          "physicalportal",
          isOpen(p, pi)
            ? "Entrar · " + worlds[pi].name
            : "Portal cerrado · " + worlds[pi].name,
          pi,
        ];
      const i = dist2(p, j.parking[1]) < dist2(p, j.parking[0]) ? 1 : 0;
      if (dist2(p, j.parking[i]) < 1.72)
        return ["mount", "Subir · " + vehicleNames[i], i];
      if (dist2(p, portal) < 2.27)
        return ["portal", p.end ? "Ir al meteorito" : "Examinar el portal"];
      return null;
    }
    if (!this.active) return null;
    if (p.area === "rift0" && this.stage >= 6 && this.stage <= 8)
      return near(p, 0, -14, 3) ? ["labreturn", "Regresar a Lumaria"] : null;
    if (p.area === "lab" && this.stage >= 8)
      return near(p, 0, 16.5, 3)
        ? ["labreturn", "Salir del laboratorio"]
        : null;
    if (q?.kind === "collect" && dist2(p, this.target) < 2.6)
      return ["collect", q.action + " · " + this.target[2]];
    if (this.boss) return k.charge === 5 ? ["burst", "¡Descarga!"] : null;
    if (k?.type === "ride" || k?.type === "dragon") return null;
    if (k?.type === "lock") {
      let n = seals.findIndex((pos) => dist2(p, pos) < 2.19);
      return n >= 0 ? ["glyph", "Encender " + glyphs[n], n] : null;
    }
    if (q?.kind === "catch") {
      let n = animals.findIndex(
        (a, i) => !j.animals.includes(i) && dist2(p, wild(i, p.time)) < 2.53,
      );
      return n >= 0 ? ["catch", "Rescatar a " + animals[n].name, n] : null;
    }
    if (!q)
      return near(p, 0, -14, 3)
        ? id === 6 && !j.homecoming
          ? ["homecoming", "Elegir la puerta"]
          : ["atlas", "Viajar"]
        : null;
    return near(p, q.x, q.z, ["boss","knight","raid"].includes(q.kind) ? 5 : 2.6)
      ? ["task", q.action]
      : null;
  }
  moveTo(area) {
    if (this.play || this.g.trial || this.g.cinema) return false;
    if (area !== "town" && !/^rift[0-6]$/.test(area)) return false;
    if (area !== "town" && (!this.p.end || !isOpen(this.p, +area.slice(4))))
      return false;
    if (area.startsWith("rift")) {
      this.j.visited ??= [];
      if (!this.j.visited.includes(+area.slice(4)))
        this.j.visited.push(+area.slice(4));
    }
    if (area === "rift1" && this.j.progress[0] === 8) this.j.progress[0] = 9;
    if (
      area === "rift0" &&
      this.j.progress[0] >= 6 &&
      this.j.progress[0] <= 8
    ) {
      this.g.enter("town");
      this.follow = this.j.cores
        ? [...portalSquare, "Plaza de los siete portales"]
        : [...labDoor, "Laboratorio secreto"];
      this.g.sniff();
      return true;
    }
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
    if (p.area === "shop") Object.assign(p, { x: 0, z: 2.1, yaw: 0 });
  }
  exitShop() {
    if(this.p.area!=="shop")return false;
    this.g.enter("town",true,shopExit(this.j.shopIndex));
    this.save();
    return true;
  }
  buy(i) {
    const { p, j } = this;
    if (
      p.area !== "shop" ||
      !shopItems[i] ||
      !shops[j.shopIndex].stock.includes(i)
    )
      return;
    const [name, cost] = shopItems[i];
    if (
      (i === 2 && j.amber) ||
      (i === 3 && j.paint) ||
      (i === 5 && j.engine) ||
      (i === 6 && j.repair)
    )
      return this.msg("Ya lo tienes.");
    if (i === 1 && p.hp === 100) return this.msg("Ya tienes toda la salud.");
    if (p.money < cost)
      return this.msg("Reparte paquetes en moto o carro para ganar Elyx.");
    p.money -= cost;
    if (i === 0) p.food++;
    if (i === 1) p.hp = 100;
    if (i === 2) j.amber = true;
    if (i === 3) j.paint = true;
    if (i === 4) p.food += 2;
    if (i === 5) j.engine = true;
    if (i === 6) j.repair = true;
    this.fx(1);
    this.msg("Compraste " + name);
    this.save();
  }
  use(h) {
    const [action, , i] = h,
      { p, j, g, q, id } = this;
    switch (action) {
      case "return":
        this.exitShop();
        break;
      case "store":
        j.shopIndex = i ?? 0;
        g.enter("shop");
        break;
      case "labdoor":
        if (!p.end || j.progress[0] < 6)
          return this.msg(
            "La puerta no responde. Busca los fragmentos del meteorito y rescata a las diez criaturas.",
          );
        g.enter("lab");
        this.save();
        break;
      case "labreturn": {
        const wasLab = p.area === "lab";
        g.enter("town");
        if (wasLab) {
          [p.x, p.z] = labDoor;
          p.z += 0.4;
        } else {
          [p.x, p.z] = portal;
          p.z += 1;
        }
        g.trail.x = p.x + 1;
        g.trail.z = p.z;
        this.follow = j.cores
          ? [...portalSquare, "Plaza de los siete portales"]
          : [...labDoor, "Laboratorio secreto"];
        this.save();
        g.sniff();
        break;
      }
      case "physicalportal":
        if (!p.end)
          return this.msg("Descubre primero el meteorito de Lumaria.");
        if (!isOpen(p, i))
          return this.msg(
            "Debes derrotar a " +
              worlds[i - 1].boss +
              " para abrir " +
              worlds[i].name +
              ".",
          );
        this.moveTo("rift" + i);
        break;
      case "collect": {
        const n = j.collect[q.version] || 0,
          item = q.items[n];
        this.flare(item[1], item[2], 0x87fff4);
        j.collect[q.version] = n + 1;
        this.fx(1);
        if (j.collect[q.version] === q.items.length) this.complete();
        else {
          this.msg(
            item[0] + " · " + j.collect[q.version] + "/" + q.items.length,
          );
          this.save();
        }
        break;
      }
      case "mount":
        this.vehicle = i;
        this.follow = null;
        g.sniff();
        this.fx(2);
        this.msg("Sigue la baliza para repartir un paquete · +12 Elyx");
        break;
      case "leave":
        if (
          dist2(p, j.parking[1 - this.vehicle]) < 2.65 ||
          shops.some((s) => dist2(p, s.pos) < 2.6) ||
          dist2(p, labDoor) < 3 ||
          portalSites.some((s) => dist2(p, s) < 3) ||
          dist2(p, portal) < 2.45
        ) {
          this.msg("Busca un espacio libre para estacionar.");
          break;
        }
        j.parking[this.vehicle] = [p.x, p.z];
        this.vehicle = -1;
        this.follow = null;
        this.save();
        this.fx(0);
        break;
      case "portal":
        this.follow = null;
        if (p.end) this.moveTo("rift0");
        else this.msg("Reúne las tres pistas de Lumaria.");
        break;
      case "atlas":
      case "homecoming":
      case "buy":
        this.event(action);
        break;
      case "catch": {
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
          this.msg(
            animals[i].name + " está a salvo · " + j.animals.length + "/10",
          );
          this.save();
        }
        break;
      }
      case "glyph": {
        let k = this.play;
        if (i === codes[id][k.i]) {
          this.fx(1);
          this.flare(...seals[i]);
          if (++k.i === 3) this.complete();
          else this.msg("Sigue con " + glyphs[codes[id][k.i]]);
        } else {
          k.i = 0;
          this.msg("Se apagaron. Empieza por " + glyphs[codes[id][0]]);
        }
        break;
      }
      case "burst":
        this.strike(true);
        break;
      case "post": {
        const post=epilogue[j.post];if(!j.homecoming||!post)return false;
        j.post++;this.follow=null;p.xp+=180;p.money+=35;this.flare(p.x,p.z);this.fx(5);this.save();
        this.event("post",{...post,last:j.post===epilogue.length});break;
      }
      case "task":
        if(q.kind==="fusion"){this.event("fusion");break;}
        if(q.kind==="ending"){this.event("homecoming");break;}
        if (q.kind === "gate") {
          this.complete(true);
          this.moveTo("rift1");
          break;
        }
        if (q.kind === "ship") {
          this.event("ship");
          break;
        }
        if (
          ["ride", "lock", "boss", "dragon", "knight", "king", "raid"].includes(q.kind)
        ) {
          this.event("brief", q.kind);
          break;
        }
        if (q.kind === "shop") p.money = Math.max(0, p.money - 5);
        if (q.kind === "craft") j.orbs = true;
        if (q.kind === "evolve") j.evolved = true;
        if (q.kind === "guild") j.guild = true;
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
    const won = q.kind === "boss";
    this.play = null;
    j.progress[id]++;
    if (won) {
      j.cores = Math.max(j.cores, id + 1);
      if (id === 0) j.progress[0] = 9;
    }
    if (id === 1 && q.kind === "lock") j.sword = true;
    if(q.version==="5.2")j.armor=true;
    if(q.version==="5.8")j.noxuFinal=true;
    const card={"1.2":0,"2.3":1,"3.6":3,"4.3":2,"4.8":4,"5.1":5}[q.version];
    if(card!==undefined&&!p.cards.includes(card))p.cards.push(card);
    const xp = won ? 450 : ["knight","raid"].includes(q.kind) ? 340 : 110,
      money = won ? 55 : q.kind === "shop" ? 0 : 14;
    p.xp += xp;
    p.money += money;
    p.hp = 100;
    this.g.player.y = this.g.player.vy = 0;
    this.g.player.attack = 0;
    this.flare(p.x, p.z);
    this.fx(5);
    this.save();
    if (!silent) this.event("chapter", { q, id, xp, money, won });
  }
  chooseShip(i) {
    if (this.q?.kind !== "ship" || i < 0 || i > 2) return;
    const cost = [0, 18, 35][i];
    if (this.p.money < cost) return this.msg("No tienes suficientes Elyx.");
    this.p.money -= cost;
    this.j.ship = i;
    this.complete();
  }
  judgment(which) {
    if (!this.active || this.q?.kind !== "king") return;
    if (which !== 1)
      return this.msg(
        "Mira otra vez. La huella es de Solovino. ¿Quién usa una corona?",
      );
    this.complete();
  }
  chooseFusion(which){
    if(this.q?.kind!=="fusion"||![0,1].includes(which))return;
    this.j.fusion=which;
    this.complete();
  }
  resolve(which) {
    if (this.j.cores !== 7 || this.j.homecoming || !endings[which]) return;
    this.j.homecoming = true;
    this.j.choice=endings[which].name;
    this.j.ending=which;
    this.j.progress[6]=quests[6].length;
    this.p.xp += 707;this.p.money+=70;
    this.fx(5);
    this.save();
    this.event("resolution",endings[which]);
  }
  start() {
    const { g, p, id, q } = this;
    if (
      !q ||
      this.play ||
      !["ride","lock","boss","dragon","knight","raid"].includes(q.kind) ||
      !this.active ||
      (id === 0 && this.stage >= 6 && p.area !== "lab")
    )
      return;
    const k = (this.play = { type: q.kind, i: 0, t: 0 });
    this.follow = null;
    g.guide = 0;
    g.player.pitch = g.player.y = g.player.vy = 0;
    if (q.kind === "lock") {
      towards(p, ...seals[codes[id][0]]);
    } else if (q.kind === "ride") {
      Object.assign(p, { x: 0, z: 14, yaw: 0 });
      k.left = id === 4 ? 11 : 55;
      k.flash = 2.4;
      k.shields=(p.cards.includes(2)?1:0)+(this.j.amber?1:0);
      k.rescue=!!p.paw;
      k.steer = 0.5;
    } else if (q.kind === "dragon") {
      k.hp = 3;
      this.g.player.attack = 0;
      p.z = -0.5;
      p.x = -11;
      p.yaw = 0;
    } else if (["boss", "knight","raid"].includes(q.kind)) {
      const knight = q.kind === "knight",raid=q.kind==="raid";
      p.x = 0;
      p.z = 6;
      p.yaw = 0;
      p.hp = 100;
      let [title, move, a, b, hp] = fights[id];
      if (knight) hp = 6;
      if(raid){hp=24;title="Eco de Kronex";}
      if(id===6)hp=124;
      if(this.j.cycle)hp=Math.ceil(hp*(1+Math.min(this.j.cycle,3)*.2));
      Object.assign(k, {
        type: "fight",
        wave: 0,
        knight,raid,phase:1,
        hp,
        max: hp,
        title: knight ? "Caballero 1" : title,
        move,
        patterns: [a, b],
        x: 0,
        z: -4,
        next: 1.15,
        turn: 0,
        charge: 0,
        rescue: !!p.paw,
        shields: (this.j.amber ? 1 : 0) + (p.cards.includes(2) ? 1 : 0)+(this.j.fusion===1?1:0),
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
    this.event("defeat");
  }
  strike(ultimate = false) {
    const { p, g, play: k, id } = this;
    if (!k || !this.shot || k.death > 0) return;
    if (ultimate && k.charge !== 5) return;
    const dragon = k.type === "dragon",
      x = dragon ? -11 : k.x,
      z = dragon ? -7 : k.z;
    g.player.face = Math.atan2(x - p.x, z - p.z);
    if (!near(p, x, z, g.aim ? 21 : 15.7) && !ultimate) {
      this.msg("Acércate o mantén la mira.");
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
    k.hp = Math.max(
      0,
      k.hp - (ultimate ? (this.j.evolved ? 12 : 7)+(this.j.noxuFinal?7:0)+(this.j.fusion===0?4:0) : (this.j.sword ? 2 : 1)+(this.j.fusion===0?1:0)),
    );
    if (k.hp <= 0) {
      if ((k.knight && k.wave < 6)||(k.raid&&k.wave<2)) {
        k.wave++;
        k.max = k.hp = k.raid?24+8*k.wave:6+2*k.wave;
        k.title = k.raid?["Eco de Kronex","Eco de Glacior","Eco de Zarkhion"][k.wave]:"Caballero " + (k.wave + 1);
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
    if ((k.shields||0) > 0) {
      k.shields--;
      this.fx(1);
      this.msg("El escudo ha bloqueado el golpe.");
      return;
    }
    this.p.hp = Math.max(0, this.p.hp - (this.j.armor ? 15 : k.knight ? 18 : 25));
    this.event("hurt");
    if (this.p.hp === 0 && k.rescue) {
      this.p.hp = 30;
      k.rescue = false;
      this.fx(3);
      this.msg("¡Solovino te salvó! · +30 de salud");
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
    if(id===6){
      const phase=k.hp>k.max*.67?1:k.hp>k.max*.33?2:3;
      if(phase!==k.phase){k.phase=phase;k.wind=null;k.guard=.72;k.next=.95;this.flare(k.x,k.z,0xdd82ff);this.msg(["","Zarkhion · Despertar","Zarkhion · Ruptura de realidades","Zarkhion · Último núcleo"][phase]);this.fx(2);}
    }
    k.guard = Math.max(0, k.guard - dt);
    k.hit = Math.max(0, k.hit - dt);
    k.x =
      Math.sin(k.t * (k.knight ? 0.76 : 0.53) + k.wave) * (k.knight ? 5 : 3.25);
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
        ? ["spot", "beam", "wave"][k.wave % 3]
        : k.raid ? ["spot","wave","cross"][k.wave]
        : id === 6
          ? (k.phase===1?["spot","beam"]:k.phase===2?["cross","wave"]:["spot","wave","beam","cross"])[k.turn % (k.phase===3?4:2)]
          : k.patterns[k.turn % 2];
      const duration = (kind === "wave" ? 1.49 : 1.58) - id * 0.047;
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
          w.kind === "wave"
            ? g.player.y < 0.43
            : w.kind === "spot"
              ? near(p, w.x, w.z, 2.47)
              : Math.abs(p.x - w.x) < 1.66 ||
                (w.kind === "cross" && Math.abs(p.z - w.z) < 1.66);
        this.flare(w.x, w.z, 0xff3654);
        k.wind = null;
        k.next = id===6&&k.phase===3?.62:k.hp > k.max * 0.52 ? 1.05 : 0.57;
        if (hit) this.damage();
      }
    }
  }

  step(dt) {
    let { p, j, g, play: k, id } = this;
    this.arrive = Math.max(0, this.arrive - dt);
    if (this.drive) {
      j.parking[this.vehicle] = [p.x, p.z];
      if (dist2(p, cargoStops[j.delivered % cargoStops.length]) < 3) {
        j.delivered++;
        if(!this.follow)g.path = [];
        p.money += 12;
        p.xp += 25;
        this.fx(5);
        this.msg("Entrega " + j.delivered + " · +12 Elyx · +25 XP");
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
        k.wind = { x: p.x, z: p.z, kind: "spot", life: 1.42, duration: 1.42 };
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
    if (
      near(p, x, z, 1.82) &&
      (!high || (id === 2 && this.q?.version === "3.3") || g.player.y > 0.38)
    ) {
      this.flare(x, z, 0x92fff2);
      this.fx(1);
      if (id === 4) k.left = 11;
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
        p.yaw +=
          wrap(angle(p, ...tracks[this.id][k.i]) - p.yaw) *
          Math.min(1, dt * 13);
    }
    if (this.boss)
      p.yaw += wrap(angle(p, k.x, k.z) - p.yaw) * Math.min(1, dt * 4);
  }
  boost() {
    return this.drive
      ? (this.vehicle ? 2.07 : 1.76) * (this.j.engine ? 1.18 : 1)
      : this.racing && this.id < 2
        ? 1.42
        : 1;
  }
  get status() {
    const k = this.play;
    if (!k) return "";
    if (k.type === "ride")
      return (
        "Aro " +
        (k.i + 1) +
        "/" +
        tracks[this.id].length +
        " · " +
        (this.id === 4 ? "Aire " : "") +
        Math.ceil(k.left) +
        " s" +
        (tracks[this.id][k.i][2] && this.q?.version!=="3.3" ? " · ¡Salta!" : "")
      );
    if (k.type === "lock")
      return codes[this.id]
        .map((v, i) => (i < k.i ? "✓" : glyphs[v]))
        .join(" › ");
    if (k.type === "dragon") return "Cadenas · " + k.hp + " · Dispara";
    if (k.type === "fight") {
      let w = k.wind;
      return k.death
        ? "¡Victoria!"
        : w
          ? w.kind === "wave"
            ? w.life < 0.58
              ? "¡Salta YA!"
              : "Prepárate para saltar"
            : w.kind === "cross"
              ? "Sal en diagonal"
              : w.kind === "beam"
                ? "Muévete de lado"
                : "¡Sal del círculo!"
          : k.guard > 0
            ? "Escudo activo"
            : "Pulso · " + k.charge + "/5";
    }
    return "";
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
      if (
        Math.max(Math.min(a, c), Math.min(e, f), 0) <=
        Math.min(Math.max(a, c), Math.max(e, f), 1)
      )
        return true;
    }
    return false;
  };
  if (!blocked(from, target)) return [target];
  if (
    Math.max(
      Math.abs(p.x),
      Math.abs(p.z),
      Math.abs(target[0]),
      Math.abs(target[1]),
    ) > 40
  ) {
    const r=2,W=Math.floor(cityLimit/2)*2+1,origin=-(W-1);
    const at=(x,z)=>Math.round((x-origin)/r)+Math.round((z-origin)/r)*W;
    const pos=i=>[origin+(i%W)*r,origin+Math.floor(i/W)*r];
    const occupied=new Uint8Array(W*W);
    // Rasterize with a safety margin to prevent clipping between grid cells.
    for(const b of solid){
      const loX=Math.max(0,Math.ceil((b.x-b.w-.84-origin)/r)),
            hiX=Math.min(W-1,Math.floor((b.x+b.w+.84-origin)/r)),
            loZ=Math.max(0,Math.ceil((b.z-b.d-.84-origin)/r)),
            hiZ=Math.min(W-1,Math.floor((b.z+b.d+.84-origin)/r));
      for(let iz=loZ;iz<=hiZ;iz++)for(let ix=loX;ix<=hiX;ix++)occupied[ix+iz*W]=1;
    }
    const nearest=a=>{
      let xi=Math.round((a[0]-origin)/r),zi=Math.round((a[1]-origin)/r),best=-1,dist=Infinity;
      for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
        let x=xi+i,z=zi+j;if(x<0||z<0||x>=W||z>=W)continue;
        let k=x+z*W,v=pos(k),d=Math.hypot(v[0]-a[0],v[1]-a[1]);
        if(!occupied[k]&&d<dist&&!blocked(a,v)){dist=d;best=k;}
      }
      return best;
    };
    const start=nearest(from),end=nearest(target);
    if(start>=0&&end>=0){
      const queue=new Int32Array(W*W),prev=new Int32Array(W*W).fill(-1);
      let head=0,tail=1;queue[0]=start;prev[start]=start;
      while(head<tail){
        const u=queue[head++];if(u===end)break;
        const x=u%W,z=Math.floor(u/W);
        for(const k of [x>0?u-1:-1,x<W-1?u+1:-1,z>0?u-W:-1,z<W-1?u+W:-1]){
          if(k>=0&&prev[k]<0&&!occupied[k]){prev[k]=u;queue[tail++]=k;}
        }
      }
      if(prev[end]>=0){
        const route=[target];
        for(let u=end;u!==start;u=prev[u])route.push(pos(u));
        route.push(pos(start));route.reverse();
        const result=[];let last=from,offset=0;
        while(offset<route.length){
          let i=route.length-1;
          while(i>offset&&blocked(last,route[i]))i--;
          last=route[i];result.push(last);offset=i+1;
        }
        return result;
      }
    }
  }
  const nodes = [from, target];
  for (const b of solid) {
    if (Math.abs(b.x) > 40 || Math.abs(b.z) > 40) continue;
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const x = b.x + s * (b.w + 0.93),
          z = b.z + t * (b.d + 0.93);
        if (
          !solid.some(
            (o) =>
              Math.abs(o.x - x) < o.w + 0.54 && Math.abs(o.z - z) < o.d + 0.54,
          )
        )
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
