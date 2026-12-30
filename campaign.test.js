import test from "node:test";
import assert from "node:assert/strict";
import { Game, dist } from "./src/game.js";
import { fresh, newHero, newPlus } from "./src/data.js";
import { worlds, isOpen, tracks, cargoStops, quests, endings, epilogue } from "./src/realms.js";
import { town } from "./src/places.js";
import { shop } from "./src/city.js";
import { atlas } from "./src/atlas.js";
import {
  labDoor,
  portalSites,
  cityLimit,
  formerLimit,
  destinations,
  shops,
  makeTraffic,
  trafficPosition,
  tickTraffic,
  signal,
} from "./src/metropolis.js";

const pen = new Proxy({}, { get: () => () => pen, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen }) };
const rooms = { town: town().solid, shop: shop().solid };
function create(p = fresh(newHero()), fast = false) {
  const events = [];
  const g = new Game(
    p,
    { opts: { sens: 1 }, room: (k) => rooms[k] || [], ray() {}, burst() {} },
    (event, value) => events.push([event, value]),
  );
  const step = (dx = 0, dz = 0) =>
    g.update(1 / 60, { dx, dz, turn: 0, pitch: 0, fast });
  return { g, r: g.road, p, events, step };
}
function approach({ g, p, step }, pos, limit = 1.25) {
  for (let i = 0; i < 1100; i++) {
    let [x, z] = pos || g.target;
    if (dist(p, x, z) < limit) return;
    p.yaw = Math.atan2(p.x - x, p.z - z);
    step(0, -1);
  }
  assert.fail(
    "Destino inalcanzable desde " + [p.x, p.z] + " hacia " + (pos || g.target),
  );
}
test("Tierra es el único mundo abierto al principio. Las partidas antiguas conservan el avance", () => {
  const old = fresh(newHero());
  old.area = "town";
  old.money = 82;
  old.cards = [2, 3];
  old.done = [0, 1];
  const { r } = create(old);
  assert.match(atlas(null), /Vence a Kronex/);
  assert.ok(isOpen(old, 0));
  assert.equal(r.moveTo("rift0"), false);
  assert.equal(r.moveTo("rift1"), false);
  assert.equal(old.money, 82);
  assert.deepEqual(old.cards, [2, 3]);
  assert.equal(old.journey.cores, 0);
});
test("Desde casa se puede conducir, ganar Elyx, entrar a la tienda, comprar y volver a la calle", () => {
  const a = create(),
    { p, g, r } = a;
  g.enter("town");
  approach(a, r.j.parking[0]);
  g.use();
  assert.equal(r.vehicle, 0);
  approach(a, [0, 7.5]);
  g.use();
  assert.equal(r.drive, false);
  approach(a, [4, 4]);
  approach(a, r.j.parking[1]);
  g.use();
  assert.equal(r.vehicle, 1);
  for (let i = 0; i < 910 && !r.j.delivered; i++) a.step(0, -1);
  assert.equal(r.j.delivered, 1);
  assert.ok(p.money >= 27);
  g.use();
  g.enter("town");
  r.follow = [9.5, 7.5, "Tienda"];
  g.sniff();
  for (let i = 0; i < 400 && g.prompt?.[0] !== "store"; i++) a.step(0, -1);
  assert.equal(g.prompt?.[0], "store");
  g.use();
  assert.equal(p.area, "shop");
  approach(a, [0, -1.35]);
  assert.equal(g.prompt[0], "buy");
  let initial = p.money;
  r.buy(3);
  r.buy(3);
  assert.equal(p.money, initial - 18);
  r.buy(0);
  assert.equal(p.food, 3);
  assert.equal(p.money, initial - 23);
  approach(a, [0, 4.2]);
  g.use();
  assert.equal(p.area, "town");
  assert.equal(create(structuredClone(p)).r.j.paint, true);
});
function race(a) {
  const { p, g, r, step } = a;
  for (let t = 0; t < 3450 && r.racing; t++) {
    const [x, z, high] = tracks[r.id][r.play.i];
    if (dist(p, x, z) < 3.2 && high && g.player.y === 0) g.jump();
    step(0, -1);
  }
  assert.ok(!r.play);
}
function battle(a) {
  const { p, g, r, step } = a;
  let direction = 1;
  for (let t = 0; t < 3800 && r.boss; t++) {
    const w = r.boss.wind;
    if (w?.kind === "wave" && w.life < 0.36 && g.player.y === 0) g.jump();
    if (w && w.kind !== "wave" && w.life > w.duration - 0.024)
      direction = p.x > 0 ? -1 : 1;
    g.shoot();
    if (g.prompt?.[0] === "burst") g.use();
    const evade = w && w.kind !== "wave" && w.life > w.duration - 0.94;
    step(
      evade ? direction : 0,
      evade && w.kind === "cross" ? (w.z > 6 ? -1 : 1) : 0,
    );
  }
  assert.ok(!r.play);
}
for (const fast of [false, true])
  test(
    "Ganar cada jefe, guardar, abrir solo el siguiente portal y volver a casa · " +
      (fast ? "corriendo" : "andando"),
    () => {
      let a = create(undefined, fast);
      a.p.end = true;
      a.p.met = true;
      a.p.cards = fast ? [0, 1, 5] : [0];
      const versions = ["1.1"];
      for (let id = 0; id < 7; id++) {
        const { g, r, p, events, step } = a;
        assert.equal(r.moveTo("rift" + id), true);
        assert.equal(r.j.cores, id);
        for (let i = id + 1; i < 7; i++)
          assert.equal(r.moveTo("rift" + i), false);
        for (let j = 0; j < quests[id].length; j++) {
          if (id === 0 && j === 8) break;
          if (id === 0 && j === 6) {
            approach(a);
            assert.equal(g.prompt[0], "labreturn");
            g.use();
            assert.equal(p.area, "town");
            // Navigate the actual city using the same route finder and collision map.
            g.sniff();
            for (let t = 0; t < 14000 && g.prompt?.[0] !== "labdoor"; t++)
              a.step(0, -1);
            assert.equal(
              g.prompt?.[0],
              "labdoor",
              "laboratory reachable " + [p.x, p.z],
            );
            g.use();
            assert.equal(p.area, "lab");
          }
          const q = r.q;
          assert.equal(r.stage, j);
          if (q.version !== "Eco") versions.push(q.version);
          if (q.kind === "gate") break;
          if (q.kind === "collect") {
            for (let n = 0; n < q.items.length; n++) {
              approach(a);
              assert.equal(g.prompt[0], "collect");
              g.use();
            }
          } else if (q.kind === "fusion") {
            approach(a);g.use();assert.equal(events.at(-1)[0],"fusion");r.chooseFusion(fast?0:1);
          } else if (q.kind === "ending") {
            approach(a);g.use();assert.equal(events.at(-1)[0],"homecoming");r.resolve(fast?2:1);
          } else if (q.kind === "ship") {
            approach(a);
            g.use();
            assert.equal(events.at(-1)[0], "ship");
            r.chooseShip(0);
          } else if (q.kind === "catch") {
            for (let n = 0; n < 10; n++) {
              approach(a);
              g.use();
              assert.equal(r.j.animals.length, n + 1);
            }
          } else {
            approach(a);
            assert.equal(g.prompt?.[1], q.action);
            g.use();
            if (q.kind === "king") {
              r.judgment(0);
              assert.equal(r.q.kind, "king");
              r.judgment(1);
            } else if (events.at(-1)[0] === "brief") {
              r.start();
              assert.ok(!r.moveTo("town"));
              if (q.kind === "lock")
                for (let n = 0; n < 3; n++) {
                  approach(a);
                  g.use();
                }
              if (q.kind === "ride") race(a);
              if (q.kind === "dragon")
                for (let t = 0; t < 130 && r.play; t++) {
                  g.shoot();
                  step();
                }
              if (["knight","boss","raid"].includes(q.kind)) battle(a);
            }
          }
          assert.equal(
            r.stage,
            id === 0 && q.kind === "boss" ? 9 : j + 1,
            worlds[id].name +
              " " +
              q.label +
              " · " +
              JSON.stringify(events.at(-1)),
          );
          assert.equal(r.j.cores, quests[id].slice(0,j+1).some(q=>q.kind==="boss") ? id+1 : id);
        }
        assert.ok(!events.some((e) => e[0] === "defeat"));
        a = create(JSON.parse(JSON.stringify(p)), fast);
      }
      assert.equal(versions.length, 49);
      assert.equal(versions.at(-1), "5.10");
      assert.equal(a.r.j.cores, 7);
      assert.equal(a.r.j.progress[0], 9);
      assert.equal(a.r.j.animals.length, 10);
      assert.equal(a.r.j.homecoming,true);
      let xp = a.p.xp;
      a.r.resolve(1);
      assert.equal(a.p.xp, xp);
      assert.equal(a.r.j.homecoming, true);
      assert.equal(a.r.moveTo("town"), true);
    },
  );
test("Una derrota permite reintentar sin entregar núcleos por error", () => {
  const { p, r, g, step, events } = create();
  p.end = true;
  r.moveTo("rift0");
  r.j.progress[0] = 7;
  g.enter("lab");
  r.start();
  for (let n = 0; n < 1200 && r.boss; n++) step();
  assert.equal(events.at(-1)[0], "defeat");
  assert.equal(p.hp, 100);
  assert.equal(r.stage, 7);
  assert.equal(r.j.cores, 0);
  r.start();
  assert.ok(g.road.boss);
  r.abort();
  assert.ok(r.moveTo("town"));
});

test("La huella de oro salva una vez por combate. Las mejoras no se compran dos veces", () => {
  const { p, r, g } = create();
  p.end = true;
  p.paw = true;
  r.moveTo("rift0");
  r.j.progress[0] = 7;
  g.enter("lab");
  r.start();
  for (let i = 0; i < 4; i++) r.damage();
  assert.equal(p.hp, 30);
  assert.ok(r.boss);
  assert.equal(r.boss.rescue, false);
  r.damage();
  r.damage();
  assert.equal(r.boss, null);
  g.enter("shop");
  p.money = 75;
  r.buy(2);
  r.buy(2);
  assert.equal(p.money, 47);
  r.moveTo("rift0");
  g.enter("lab");
  r.start();
  assert.equal(r.boss.shields, 1);
  assert.ok(r.boss.rescue);
});
test("La moto no tapa al carro, la tienda ni el portal al estacionar", () => {
  const { r, p, g } = create();
  g.enter("town");
  const [x, z] = r.j.parking[0];
  Object.assign(p, { x, z });
  g.use();
  assert.equal(r.vehicle, 0);
  [p.x, p.z] = r.j.parking[1];
  g.use();
  assert.equal(r.vehicle, 0);
  Object.assign(p, { x: 9.5, z: 6.5 });
  g.use();
  assert.equal(r.vehicle, 0);
  Object.assign(p, { x: 0, z: -15.4 });
  g.use();
  assert.equal(r.vehicle, 0);
  Object.assign(p, { x: 4, z: -4 });
  g.use();
  assert.equal(r.vehicle, -1);
});

test("La ciudad ampliada tiene cinco veces la superficie y siete portales físicos bloqueados", () => {
  const { g, r, p } = create();
  g.enter("town");
  p.end = true;
  assert.ok((cityLimit / formerLimit) ** 2 >= 5);
  for (let [i, [x, z]] of portalSites.entries()) {
    [p.x, p.z] = [x, z];
    assert.equal(g.prompt?.[0], "physicalportal");
    assert.equal(g.prompt[2], i);
    if (i > 0) {
      g.use();
      assert.equal(p.area, "town");
    }
  }
  [p.x, p.z] = labDoor;
  g.use();
  assert.equal(p.area, "town");
  r.j.progress[0] = 6;
  g.use();
  assert.equal(p.area, "lab");
  assert.equal(r.q.kind, "lock");
  assert.equal(r.moveTo("rift1"), false);
});
test("Las ocho tiendas están disponibles y el tráfico responde a los semáforos", () => {
  const { g, r, p } = create();
  g.enter("town");
  for (let [i, shop] of shops.entries()) {
    [p.x, p.z] = shop.pos;
    assert.equal(g.prompt[0], "store");
    g.use();
    assert.equal(p.area, "shop");
    assert.equal(r.j.shopIndex, i);
    g.enter("town");
  }
  const traffic = makeTraffic();
  assert.ok(traffic.some((c) => c.moto) && traffic.some((c) => !c.moto));
  const car = {
    ...traffic.find((c) => c.axis === 0 && c.line === 60 && c.d === 1),
    s: 186,
    speed: 0,
  };
  const [x, z] = trafficPosition(car);
  assert.equal(x, -66);
  for (let i = 0; i < 60; i++) tickTraffic([car], 11 + i / 60, 1 / 60);
  assert.ok(trafficPosition(car)[0] <= -65.1);
  for (let i = 0; i < 120; i++) tickTraffic([car], 1 + i / 60, 1 / 60);
  assert.ok(trafficPosition(car)[0] > -65);
});

test("Metrópolis: recorrer desde casa los seis barrios nuevos y entrar a una tienda lejana",()=>{
  const a=create(),{g,r,p}=a;g.enter("town");
  const outer=rooms.town.filter(b=>b.outer&&b.tall);
  assert.ok(outer.length>300, "las afueras tienen edificios reales");
  for(const sx of [-1,1])for(const sz of [-1,1])
    assert.ok(outer.filter(b=>sx*b.x>formerLimit&&sz*b.z>formerLimit).length>35);
  approach(a,r.j.parking[1]);g.use();assert.ok(r.drive);
  for(const d of destinations.slice(1)){
    r.follow=[...d.pos,d.name];g.sniff();
    for(let i=0;i<14000&&dist(p,...d.pos)>1.6;i++)a.step(0,-1);
    assert.ok(dist(p,...d.pos)<=1.6, d.name+" "+p.x+","+p.z);
  }
  const spot=[shops[4].pos[0],shops[4].pos[1]+4.5];
  r.follow=[...spot,"Estacionamiento"];g.sniff();
  for(let i=0;i<14000&&dist(p,...spot)>1.25;i++)a.step(0,-1);
  assert.ok(dist(p,...spot)<=1.25);
  g.use();assert.ok(!r.drive);
  approach(a,shops[4].pos);
  assert.equal(g.prompt?.[0],"store");g.use();assert.equal(p.area,"shop");
});

test("5.10 · Las tres decisiones producen desenlaces distintos y se guardan una sola vez",()=>{
 for(let i=0;i<3;i++){
   const a=create(),{p,r,g}=a;p.end=true;r.j.cores=6;r.resolve(i);assert.equal(r.j.homecoming,false);
   r.j.cores=7;r.j.progress[6]=3;g.enter("rift6");r.resolve(i);
   assert.equal(r.j.ending,i);assert.equal(r.j.choice,endings[i].name);
   assert.equal(r.stage,quests[6].length);const xp=p.xp;
   r.resolve((i+1)%3);assert.equal(p.xp,xp);
   assert.equal(create(structuredClone(p)).r.j.ending,i);
 }
});
test("5.10 · Epílogo realizable a pie y Nueva Partida+ conserva la partida original",()=>{
 const a=create(),{g,r,p}=a;p.end=true;r.j.cores=7;r.j.progress=quests.map(q=>q.length);r.j.noxuFinal=true;r.j.armor=true;r.j.fusion=0;
 r.resolve(1);g.enter("town");
 for(const d of epilogue){
   g.sniff();for(let i=0;i<18000&&g.prompt?.[0]!=="post";i++)a.step(0,-1);
   assert.equal(g.prompt?.[0],"post",d.name+" "+p.x+","+p.z);g.use();
 }
 assert.equal(r.j.post,3);const saved=JSON.stringify(p);const next=newPlus(p);
 assert.equal(JSON.stringify(p),saved);assert.equal(next.journey.cores,0);assert.equal(next.journey.cycle,1);assert.equal(next.journey.armor,true);
 assert.equal(next.money,p.money);assert.equal(next.xp,p.xp);assert.equal(next.journey.homecoming,false);
 assert.equal(isOpen(next,1),false);assert.equal(isOpen(next,0),true);
});
test("5.10 · Migración desde 4.9 y expediciones Eco conserva núcleos y no reinicia misiones",()=>{
 const p=fresh(newHero());p.end=true;p.money=999;p.journey={edition:49,cores:6,progress:[9,10,10,4,5,2,1],animals:[0,1],records:{},homecoming:false};
 let r=create(p).r;assert.equal(r.j.cores,6);assert.equal(r.j.progress[4],5);assert.equal(r.j.progress[5],4);assert.equal(r.j.progress[6],1);
 r.j.progress[5]=6;const next=create(structuredClone(p)).r;assert.equal(next.j.progress[5],6);assert.equal(next.p.money,999);
});

test("5.10.1 · Se sale por las ocho puertas sin quedar dentro de ningún edificio",()=>{
  for(const [i,s] of shops.entries()){
    const a=create(),{g,r,p,step}=a;g.enter("town");[p.x,p.z]=s.pos;
    assert.equal(g.prompt[0],"store");g.use();assert.equal(p.area,"shop");assert.equal(r.j.shopIndex,i);
    approach(a,[0,-1.5],.5);assert.equal(g.prompt[0],"buy");
    approach(a,[0,4.2],.5);assert.equal(g.prompt[0],"return");
    g.use();assert.equal(p.area,"town");
    assert.ok(!g.solid.some(b=>Math.abs(p.x-b.x)<b.w+.291&&Math.abs(p.z-b.z)<b.d+.291),s.name);
    assert.notEqual(g.prompt?.[0],"store");
    const [x,z]=[p.x,p.z];
    for(let n=0;n<60;n++)step(0,-1);
    assert.ok(dist(p,x,z)>2,s.name+" tiene salida transitable");
    const saved=structuredClone(p);assert.equal(create(saved).p.area,"town");
  }
});
test("5.10.1 · Recupera la partida atrapada de la versión anterior sin borrar monedas ni progreso",()=>{
  const old=fresh(newHero());old.area="town";old.x=9.5;old.z=8.2;old.money=119;old.xp=740;old.cards=[0,2];old.journey={edition:510,cores:1,progress:[9,0,0,0,0,0,0],shopIndex:0};
  const {g,p,r,step}=create(old);
  assert.ok(g.recovered);assert.equal(p.area,"town");
  assert.equal(p.money,119);assert.equal(p.xp,740);assert.deepEqual(p.cards,[0,2]);assert.equal(r.j.cores,1);
  assert.ok(!g.solid.some(b=>Math.abs(p.x-b.x)<b.w+.291&&Math.abs(p.z-b.z)<b.d+.291));
  const [x,z]=[p.x,p.z];for(let n=0;n<60;n++)step(0,-1);assert.ok(dist(p,x,z)>2);
});
test("5.10.1 · Recupera coordenadas erróneas dentro de la tienda y permite salida rápida desde cualquier punto",()=>{
  const old=fresh(newHero());old.area="shop";old.x=151;old.z=-152;old.journey={edition:510,shopIndex:4};
  const {g,p,r}=create(old);assert.ok(g.recovered);assert.equal(p.area,"shop");assert.ok(Math.abs(p.x)<5&&Math.abs(p.z)<5);
  assert.ok(r.exitShop());assert.equal(p.area,"town");assert.ok(dist(p,...shops[4].pos)<4);
  assert.equal(r.exitShop(),false);
});
