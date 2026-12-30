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
  sign(root, "TIENDA", 9.5, 3.73, 7.24, Math.PI, 3.75);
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
  for (let j = 0; j < 21; j++)
    box(
      g,
      j % 2 ? "#c27542" : "#c67c52",
      0,
      -0.095,
      j * 0.56 - 5.6,
      15,
      0.19,
      0.56,
    );
  let walls = [];
  for (let i = 0; i < 4; i++) {
    const a = node(root);
    a.rotation.y = (i * Math.PI) / 2;
    const d = i % 2 ? 7.44 : 5.95;
    box(a, stone, 0, 2.733, -d, 15, 5.47, 0.16);
    box(a, wood, 0, 0.716, -d + 0.084, 15, 1.431, 0.12);
    box(a, wood, 0, 4.9, -d + 0.11, 15, 0.208, 0.15);
    if (i === 2) box(a, blue, 0, 1.7, -d + 0.21, 2, 3.4, 0.16);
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
  box(g, "#9a3240", 0, 0.012, 1.323, 3.473, 0.023, 6.85);
  for (let s of [-1, 1])
    box(g, gold, 1.539 * s, 0.031, 1.323, 0.071, 0.013, 6.85);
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
      seller.userData.animate(t, 0, false, 0);
      for (let [a, d] of walls)
        a.visible =
          -(sin(a.rotation.y) * cam.x + cos(a.rotation.y) * cam.z) < d - 0.65;
    },
  };
}
