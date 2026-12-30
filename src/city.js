import * as T from "../lib/three.module.min.js";
import {
  node,
  mesh,
  box,
  cyl,
  egg,
  rock,
  gem,
  rod,
  ring,
  glow,
  bake,
  sin,
  cos,
  tau,
  tex,
  seed,
} from "./shapes.js";
import { vehicle, gateway } from "./models.js";
import { shops,cityLimit } from "./metropolis.js";
import { portal, cargoStops } from "./realms.js";
import { person } from "./actors.js";
const gold = "#ffc956",
  stone = "#d5ceae",
  wood = "#774632",
  brick = "#af493c",
  blue = "#346295",
  ink = "#252f52";
export function sign(p, label, x, y, z, yaw = 0, w = 3.3) {
  const img = tex(
    512,
    (ctx) => {
      ctx.fillStyle = "#263263";
      ctx.fillRect(0, 0, 512, 126);
      ctx.strokeStyle = "#f9be5d";
      ctx.lineWidth = 9;
      ctx.strokeRect(6, 6, 500, 114);
      ctx.fillStyle = "#fff3d5";
      ctx.font = "900 62px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, 256, 87, 471);
    },
    128,
  );
  const m = mesh(
    p,
    new T.PlaneGeometry(w, w / 4),
    new T.MeshBasicMaterial({ map: img }),
    x,
    y,
    z,
  );
  m.rotation.y = yaw;
  return m;
}
export function district(root, g, solid, occluders) {
  const rand = seed(187);
  const door = gateway();
  root.add(door);
  door.position.set(portal[0], 0, portal[1]);
  door.scale.setScalar(0.812);
  sign(root, "MERCADO ELYX", 9.5, 3.73, 7.24, Math.PI, 4.1);
  for(const x of [8.1,10.9]){
    box(g,"#544370",x,1.12,7.86,.14,2.24,.15);
    box(g,"!#ffdb82",x,1.95,7.72,.27,.42,.14);
  }
  box(g,"#ffd791",9.5,.014,7.22,2.8,.038,1.1);
  box(g,"#235b68",9.5,.038,7.22,2.55,.016,.88);
  for (let j = -5; j <= 5; j++)
    box(
      g,
      j % 2 ? "#ff7737" : "#fff3d3",
      9.5 + j * 0.398,
      2.948,
      7.598,
      0.39,
      0.16,
      1.05,
    ).rotation.x = -0.35;
  // Ring road, painted lines and crossings.
  for (let i = 0; i < 4; i++) {
    const a = node(g);
    a.rotation.y = (i * tau) / 4;
    box(a, "#48536b", 0, -0.069, 34, 74, 0.128, 6.88);
    for (let j = -8; j <= 8; j++)
      box(a, "#efd888", j * 4, 0.0091, 34, 1.92, 0.013, 0.121);
    for (let s of [-1, 1]) {
      box(a, stone, 0, 0.014, 34 + 3.494 * s, 62, 0.082, 0.284);
      for (let x of [-14, 14]) {
        box(a, "#687187", x, -0.063, 26, 4.9, 0.09, 10.2);
        for (let j = 0; j < 9; j++)
          box(a, "#fff4db", x, 0.021, 31.56 + j * 0.6, 2.18, 0.01, 0.262);
      }
    }
    for (let x = -44; x <= 44; x += 8) {
      if (Math.abs(x) < 7 || Math.abs(Math.abs(x)-28)<1) continue;
      const h = 9 + rand() * 22,
        w = 6.16 + rand(),
        u = node(root);
      u.rotation.y = (i * tau) / 4;
      const b = node(u, x, 0, 43.83);
      box(
        b,
        ["#ffdb9a", "#e1a181", "#86cabf", "#d79f69"][Math.floor(rand() * 4)],
        0,
        h / 2,
        0,
        w,
        h,
        6,
      );
      box(b, ink, 0, h + 0.078, 0, w + 0.579, 0.3, 6.54);
      box(b, stone, 0, 0.221, 0, w + 0.231, 0.442, 6.193);
      for (let y = 1.8; y < h - 0.4; y += 2.215) {
        for (let j = -1; j <= 1; j++) {
          box(b, ink, j * 1.762, y, -3.023, 1.356, 1.48, 0.12);
          box(b, ink, j * 1.762, y, 3.023, 1.356, 1.48, 0.12);
          box(b, "#609db8", j * 1.762, y, 3.086, 1.194, 1.28, 0.04);
          box(b, stone, j * 1.762, y - 0.704, 3.196, 1.482, 0.108, 0.42);
          box(b, "#acd1de", j * 1.762, y + 0.26, 3.119, 1.08, 0.55, 0.018);
          box(
            b,
            rand() > 0.63 ? "!#ffdc88" : "#5491b2",
            j * 1.762,
            y,
            -3.086,
            1.194,
            1.28,
            0.04,
          );
          box(b, stone, j * 1.762, y - 0.704, -3.196, 1.482, 0.108, 0.422);
        }
      }
      box(b, wood, 0, 1.192, -3.205, 1.61, 2.396, 0.16);
      box(b, i % 2 ? brick : blue, 0, 2.49, -3.532, 3.561, 0.168, 1.124);
      bake(u);
      const pt = {
        x: [x, 43.83, -x, -43.83][i],
        z: [43.83, -x, -43.83, x][i],
        w: i % 2 ? 3 : w / 2,
        d: i % 2 ? w / 2 : 3,
      };
      solid.push({ ...pt, tall: true });
      occluders.push({ ...pt, w: pt.w + 0.71, d: pt.d + 0.81, obj: u });
      cyl(a, ink, x, 1.593, 38.557, 0.069, 0.13, 3.189, 7);
      box(a, "!#ffdda1", x, 3.173, 38.557, 0.366, 0.632, 0.366);
      if (x % 16 === 4) {
        cyl(a, wood, x - 1.48, 1.283, 28, 0.141, 0.257, 2.57);
        rock(a, "#59a646", x - 1.48, 3.27, 28, 1.613, 2.103, 1.556, 1);
      }
    }
    for (let j = 0; j < 10; j++) {
      let v = j * 11 - 50;
      rock(a, "#658a80", v, 3, 266, 8, 8 + rand() * 6, 7);
    }
  }
  const cars = [
    vehicle(),
    vehicle(true),
    vehicle(false, true),
    vehicle(true, true),
  ];
  const beacon = node(root);
  for (let i = 0; i < 3; i++)
    ring(beacon, "!#fdf386", 0, i * 0.21, 0, 2.08, 0.078).rotation.x =
      Math.PI / 2;
  gem(beacon, "!#ffe03e", 0, 2.2, 0, 0.721, 1.18);
  glow(beacon, 0xffce59, 0, 2, 0, 4, 0.759);
  bake(beacon);
  root.add(...cars);
  return (S, t) => {
    if (!S?.road) return;
    const { drive, vehicle: v, j } = S.road;
    door.userData.animate(t);
    cars.forEach((c, i) => {
      c.visible = i > 1 === !!j.paint;
      if (!c.visible) return;
      let m = i % 2 === v;
      c.position.set(
        ...[j.parking[i % 2][0], m ? S.player.y : 0, j.parking[i % 2][1]],
      );
      c.rotation.y = m ? S.player.face : Math.PI * 0.76;
      c.userData.animate(t, m ? S.player.speed : 0);
    });
    beacon.visible = drive;
    const [x, z] = cargoStops[j.delivered % cargoStops.length];
    beacon.position.set(x, 0.14 + 0.146 * sin(t * 3), z);
  };
}
export function shop(parent) {
  const root = node(parent),
    g = node(root),
    solid = [
      { x: 0, z: -4.2, w: 7.4, d: 1.76 },
      { x: -6.244, z: 0, w: 0.823, d: 5.81 },
      { x: 6.244, z: 0, w: 0.823, d: 5.81 },
    ];
  // Original painted timber texture, tiled across the floor.
  const rand=seed(861);
  const parquet=tex(512,(ctx,w)=>{
    ctx.fillStyle="#92522c";ctx.fillRect(0,0,w,w);
    for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
      const x=(j+(i%2)*.5)*128,y=i*64;
      ctx.fillStyle=["#b87344","#c68553","#b9784d","#d39a65"][Math.floor(rand()*4)];
      ctx.fillRect(x+1,y+1,126,62);
      ctx.fillStyle="#70412745";
      for(let n=0;n<12;n++)ctx.fillRect(x+rand()*110,y+rand()*61,8+rand()*35,1.3);
      ctx.fillStyle="#ffce9270";ctx.fillRect(x+2,y+2,124,2);
    }
  });
  parquet.wrapS=parquet.wrapT=T.RepeatWrapping;parquet.repeat.set(3,3);
  const floor=mesh(root,new T.PlaneGeometry(15,11.9),new T.MeshToonMaterial({map:parquet}),0,.001,0);
  floor.rotation.x=-Math.PI/2;floor.castShadow=false;
  // Golden cornice and posts lend the shops a crafted fantasy look.
  for(const side of [-1,1])for(const z of [-4.9,.2,4.9]){
    box(g,"#69452f",side*7.1,2.65,z,.3,5.3,.28);
    box(g,"#be8f52",side*7.1,4.65,z,.48,.25,.44);
  }
  let walls = [];
  for (let i = 0; i < 4; i++) {
    const a = node(root);
    a.rotation.y = (i * Math.PI) / 2;
    const d = i % 2 ? 7.44 : 5.95;
    box(a, stone, 0, 2.733, -d, 15, 5.47, 0.16);
    box(a, wood, 0, 0.716, -d + 0.084, 15, 1.431, 0.12);
    box(a, wood, 0, 4.9, -d + 0.11, 15, 0.208, 0.15);
    if (i === 2) {
      box(a,ink,0,1.69,-d+.18,2.66,3.38,.19);
      box(a,blue,0,1.55,-d+.29,2.28,3.1,.14);
      for(const x of [-.58,.58]){
        box(a,"#8ce4d9",x,2.17,-d+.38,1.0,1.44,.035);
        box(a,"#f0d4a0",x,2.17,-d+.42,.035,1.44,.04);
        box(a,"#f0d4a0",x,2.17,-d+.42,1.0,.045,.04);
      }
      gem(a,gold,.17,1.13,-d+.43,.08,.09);
      sign(a,"SALIDA",0,3.76,-d+.22,0,2.0);
      for(const x of [-1.55,1.55]){box(a,"#654c39",x,2.65,-d+.17,.24,5.2,.27);egg(a,"!#ffe4a8",x,2.1,-d+.42,.17,.26,.15)}
    } else if(i===0) {
      for(const x of [-5.1,5.1]){
        box(a,ink,x,2.86,-d+.15,2.33,2.2,.18);
        box(a,"#71a9c5",x,2.86,-d+.26,2.12,1.97,.05);
        box(a,"#c3ecf2",x-.45,3.29,-d+.30,.72,.80,.025);
        box(a,"#f0d0a2",x,2.86,-d+.34,.10,2.04,.04);
        box(a,"#f0d0a2",x,2.86,-d+.34,2.17,.10,.04);
        box(a,wood,x,1.74,-d+.32,2.55,.13,.48);
      }
    }
    bake(a);
    walls.push([a, d]);
  }
  const shopSigns = shops.map(s=>s.name.toUpperCase()).map((n) => sign(root, n, 0, 3.586, -5.76, 0, 6.65));
  for (let s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const z = i * 2.277 - 3.15;
      box(g, wood, s * 6.741, 1.581, z, 1.275, 3.16, 2.23);
      for (let y of [0.49, 1.55, 2.61]) {
        box(g, "#a57042", s * 6.2, y, z, 1.07, 0.16, 2.21);
        for (let k = -1; k <= 1; k++) {
          egg(
            g,
            ["#73ebb4", "#e64757", gold][(i + k + 4) % 3],
            s * 5.949,
            y + 0.318,
            z + k * 0.617,
            0.209,
          );
          cyl(g, gold, s * 5.949, y + 0.527, z + k * 0.617, 0.089, 0.115, 0.15);
        }
      }
    }
  box(g, wood, 0, 0.517, -3.19, 8.744, 1.034, 1.45);
  box(g, "#db8d48", 0, 1.051, -3.19, 8.866, 0.137, 1.55);
  for (let x = -3; x <= 3; x += 1.5)
    gem(g, gold, x, 0.546, -2.416, 0.223, 0.294);
  for (let s of [-1, 1]) {
    cyl(g, ink, s * 2.8, 1.247, -3.15, 0.504, 0.597, 0.24);
    for (let i = 0; i < 5; i++)
      egg(
        g,
        s === 1 ? gold : "#c93253",
        s * 2.84 + 0.318 * sin(i * 1.25),
        1.51,
        -3.15 + 0.28 * cos(i * 1.25),
        0.218,
      );
  }
  // Every shop uses its own carpet, emblem, palette and stock display.
  const themes=["#9b3c4e","#d98135","#265f91","#458e83","#7751af","#507c43","#327f99","#b16d46"];
  const goods=shops.map((s,i)=>{
    const a=node(root);
    box(a,themes[i],0,.027,1.20,3.55,.025,6.6);
    for(const x of [-1.55,1.55])box(a,gold,x,.048,1.20,.055,.014,6.4);
    for(const z of [-1.9,4.28])box(a,gold,0,.048,z,3.14,.014,.065);
    ring(a,"#eec981",0,.05,2.6,.76,.026).rotation.x=Math.PI/2;
    const symbol=box(a,"#f9d48b",0,.05,2.6,.73,.012,.73);symbol.rotation.y=Math.PI/4;
    box(a,themes[i],0,.65,-2.38,8.6,.76,.04);
    for(let j=0;j<s.stock.length;j++){
      const item=s.stock[j], x=(j-(s.stock.length-1)/2)*1.13;
      cyl(a,"#674c47",x,1.155,-3.03,.39,.42,.11,12);
      if(item===0||item===4){egg(a,"#dca34e",x,1.43,-3.03,.29,.22,.18);for(let k=-1;k<=1;k++)box(a,"#fff0ac",x+k*.11,1.63,-3.03,.045,.026,.20).rotation.y=.4}
      else if(item===1){cyl(a,"#5dd7d9",x,1.44,-3.03,.19,.25,.44);cyl(a,gold,x,1.72,-3.03,.13,.13,.13);gem(a,"!#c8fff4",x,1.43,-2.80,.07,.09)}
      else if(item===2){gem(a,"#ffc54a",x,1.46,-3.03,.26,.38)}
      else if(item===3){box(a,"#6e82dc",x,1.39,-3.03,.46,.40,.37);box(a,"#cbd4ff",x,1.60,-3.03,.48,.055,.40)}
      else {box(a,"#526d8a",x,1.43,-3.03,.44,.42,.40);ring(a,"!#80d6ff",x,1.45,-2.79,.14,.04);}
    }
    for(const x of [-3.95,3.95]){
      cyl(a,themes[i],x,1.29,-3.13,.31,.25,.27);
      gem(a,gold,x,1.61,-3.13,.17,.25);
    }
    bake(a);a.visible=false;return a;
  });
  // Real exit symbol on the floor, visible even when the near wall is cut away.
  const threshold=node(g,0,.045,4.82);
  box(threshold,"#246d66",0,0,0,2.55,.025,.65);
  for(let x of [-.72,0,.72]){
    const mark=gem(threshold,"!#e8ffbe",x,.035,0,.16,.035);
    mark.rotation.y=Math.PI/4;
  }
  for(const x of [-3.6,3.6]){
    rod(g,"#725333",[x,4.9,-1.25],[x,3.95,-1.25],.045,.04);
    cyl(g,"#62503a",x,3.91,-1.25,.32,.41,.1);
    egg(g,"!#fff1bf",x,3.68,-1.25,.24,.23,.24);
    cyl(g,"#b58748",x,3.45,-1.25,.38,.3,.09);
    glow(root,0xffdd88,x,3.67,-1.25,1.26,.38);
  }
  bake(g);
  const seller = person({ skin: 1 }, 1);
  seller.scale.setScalar(1.17);
  seller.position.set(0, 0, -4.35);
  root.add(seller);
  return {
    root,
    solid,
    occluders: [],
    update(t, cam, S) {
      shopSigns.forEach((s, i) =>
        s.visible === undefined
          ? null
          : (s.visible = i === (S?.road?.j?.shopIndex ?? 0)),
      );
      goods.forEach((a,i)=>a.visible=i===(S?.road?.j?.shopIndex??0));
      seller.userData.animate(t, 0, false, 0);
      for (let [a, d] of walls)
        a.visible =
          -(sin(a.rotation.y) * cam.x + cos(a.rotation.y) * cam.z) < d - 0.65;
    },
  };
}
