import * as T from "../lib/three.module.min.js";
import {
  node,
  mesh,
  box,
  egg,
  rod,
  cyl,
  ring,
  gem,
  rock,
  glow,
  bake,
  tex,
  seed,
  tau,
  sin,
  cos,
} from "./shapes.js";
import {cityLimit} from "./metropolis.js";
import { urban,building } from "./urban.js";
import { district } from "./city.js";
import { chests } from "./data.js";
const wood = "#86482e",
  beam = "#543346",
  gold = "#efb444",
  iron = "#344363",
  cream = "#ffedc4",
  slate = "#777690",
  leaf = "#478338",
  blue = "#3463ab",
  white = "#fff7de";
const half = Math.PI / 2;
function textile(type, rep) {
  const rnd = seed(112);
  const t = tex(512, (ctx, w) => {
    const base = {
      stone: "#ad9285",
      tile: "#a64d32",
      plank: "#763c25",
      grass: "#8bbb51",
    }[type];
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, w);
    if (type === "grass") {
      for (let i = 0; i < 3500; i++) {
        ctx.fillStyle = i % 2 ? "#fff26039" : "#37955939";
        const x = rnd() * w,
          y = rnd() * w;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + rnd() * 7, y + 13);
        ctx.lineTo(x + 5, y + 11);
        ctx.fill();
      }
      return;
    }
    const n = type === "plank" ? 2 : type === "tile" ? 10 : 7,
      m = type === "plank" ? 10 : type === "tile" ? 8 : 9,
      dx = w / n,
      dy = w / m;
    for (let i = 0; i < m; i++)
      for (let j = -1; j < n; j++) {
        let x = (j + (i % 2) / 2) * dx,
          y = i * dy;
        let h = type === "tile" ? 12 : type === "plank" ? 27 : 32;
        let c =
          type === "stone"
            ? `hsl(${h},30%,${71 + rnd() * 12}%)`
            : type === "tile"
              ? `hsl(${h + rnd() * 8},65%,${46 + rnd() * 16}%)`
              : `hsl(${h},55%,${46 + rnd() * 10}%)`;
        ctx.beginPath();
        ctx.roundRect(
          x + 1,
          y + 1,
          dx - 2,
          dy - 2,
          type === "tile" ? [1, 1, 15, 15] : type === "plank" ? 2 : 7,
        );
        ctx.fillStyle = c;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffefcb77";
        ctx.stroke();
        ctx.fillStyle = "#66352935";
        ctx.fillRect(x + 3, y + dy - 4, dx - 7, 3);
        if (type === "plank")
          for (let l = 0; l < 8; l++)
            ctx.fillRect(x + rnd() * 160, y + rnd() * dy, rnd() * 88, 0.9);
      }
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = i % 2 ? "#fff6cd22" : "#5e344418";
      ctx.fillRect(rnd() * w, rnd() * w, 2.5, 2);
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(...rep);
  return new T.MeshLambertMaterial({ map: t });
}
function surface(g, mat, w, d, y, x = 0, z = 0) {
  const plane = mesh(g, new T.PlaneGeometry(w, d), mat, x, y, z);
  plane.rotation.x = -half;
  plane.castShadow = false;
  return plane;
}
function pot(p, x, y, z, k = 1) {
  const a = node(p, x, y, z);
  a.scale.setScalar(k);
  cyl(a, "#bf522c", 0, 0.22, 0, 0.262, 0.179, 0.409);
  cyl(a, "#e8834c", 0, 0.419, 0, 0.286, 0.28, 0.102);
  for (let i = 0; i < 7; i++) {
    const angle = i * 2.4;
    rod(
      a,
      i % 2 ? leaf : "#8dbc3b",
      [0, 0.42, 0],
      [0.312 * sin(angle), 0.62 + 0.29 * (i % 3), 0.26 * cos(angle)],
      0.116,
      0.01,
      6,
    );
  }
}
function panes(p, x, y, z, w, h, frame = beam) {
  box(p, frame, x, y, z, w + 0.16, h + 0.17, 0.135);
  box(p, "#4685a0", x, y, z + 0.051, w, h, 0.11);
  box(p, "#8cdbe4", x, y + h * 0.24, z + 0.081, w, h * 0.44, 0.06);
  for (const [dw, dh] of [
    [w, 0.056],
    [0.06, h],
  ])
    box(p, cream, x, y, z + 0.123, dw, dh, 0.06);
  box(p, white, x, y - h / 2 - 0.1, z + 0.1, w + 0.28, 0.137, 0.34);
}
function lamp(p, x, z) {
  cyl(p, iron, x, 1.35, z, 0.05, 0.109, 2.7);
  cyl(p, iron, x, 0.256, z, 0.169, 0.23, 0.512);
  for (const y of [0.49, 2.48, 2.68, 3.28])
    cyl(p, gold, x, y, z, 0.151, 0.151, 0.086);
  cyl(p, "!#ffdf87", x, 2.944, z, 0.239, 0.144, 0.499, 6);
  cyl(p, iron, x, 3.31, z, 0.044, 0.333, 0.307, 6);
  for (let s of [-1, 1])
    rod(p, iron, [x + 0.144 * s, 2.71, z], [x + 0.235 * s, 3.2, z], 0.028);
  gem(p, gold, x, 3.535, z, 0.065, 0.12);
}
function couch(p, x, z) {
  const group = node(p, x, 0, z);
  box(group, wood, 0, 0.32, 0, 2.9, 0.49, 0.89);
  box(group, "#287980", 0, 0.751, -0.351, 2.89, 1.04, 0.28);
  for (let s of [-1, 1]) {
    box(group, "#55a5a0", 1.337 * s, 0.563, 0, 0.225, 0.807, 0.99);
    box(group, "#58bab6", 0.616 * s, 0.593, 0.058, 1.2, 0.23, 0.8);
    box(group, "#ffba42", 0.862 * s, 0.948, -0.078, 0.5, 0.5, 0.21).rotation.z =
      0.21 * s;
  }
}
function rug(p, x, z, w, d, color) {
  for (let [offset, c, h] of [
    [0, beam, 0.016],
    [0.086, color, 0.019],
    [0.24, gold, 0.022],
    [0.315, color, 0.025],
  ])
    box(p, c, x, h, z, w - offset, 0.012, d - offset);
  for (let i = -1; i <= 1; i++) {
    let a = box(p, gold, x + i * w * 0.26, 0.037, z, 0.39, 0.011, 0.39);
    a.rotation.y = 0.785;
    box(p, color, a.position.x, 0.044, z, 0.269, 0.01, 0.269).rotation.y =
      0.785;
  }
}
export function home(parent) {
  const root = node(parent),
    staticG = node(root),
    solid = [],
    walls = [];
  const block = (x, z, w, d) => solid.push({ x, z, w: w / 2, d: d / 2 });
  surface(root, textile("plank", [3, 3]), 15, 12, 0);
  // Cut-away walls fade independently when the camera rotates.
  for (let i = 0; i < 4; i++) {
    const yaw = i * half,
      width = i % 2 ? 12 : 15,
      dist = i % 2 ? 7.5 : 6;
    const wall = node(root, -sin(yaw) * dist, 0, -cos(yaw) * dist);
    wall.rotation.y = yaw;
    walls.push({ wall, yaw, dist });
    box(wall, "#ffd998", 0, 2.5, 0, width, 5, 0.187);
    box(wall, "#ac5634", 0, 0.59, 0.076, width, 1.18, 0.1);
    for (let y of [0.12, 1.17, 4.37, 4.9])
      box(wall, beam, 0, y, 0.14, width, 0.154, 0.23);
    for (let x = -width / 2; x <= width / 2 + 0.3; x += width / 4)
      box(wall, wood, x, 2.42, 0.158, 0.22, 5, 0.212);
    for (let x of [-width * 0.264, width * 0.264]) {
      panes(wall, x, 2.6, 0.2, 2.14, 2.12, wood);
      for (let s of [-1, 1]) {
        box(wall, "#2b8596", x + s * 1.151, 2.5, 0.514, 0.431, 2.68, 0.209);
        box(wall, gold, x + s * 1.151, 2.3, 0.533, 0.48, 0.161, 0.23);
      }
      box(wall, "#3f9199", x, 3.847, 0.464, 2.77, 0.35, 0.25);
    }
    if (i === 0) {
      box(wall, beam, 0, 1.64, 0.296, 2.11, 3.342, 0.363);
      box(wall, "#397288", 0, 1.56, 0.461, 1.797, 3.032, 0.185);
      for (let x = -0.77; x < 0.87; x += 0.31)
        box(wall, "#225063", x, 1.567, 0.566, 0.03, 3, 0.035);
      box(wall, cream, 0, 2.173, 0.592, 0.751, 0.751, 0.127).rotation.z = 0.785;
      box(wall, "!#94eeff", 0, 2.173, 0.67, 0.6, 0.6, 0.076).rotation.z = 0.785;
      egg(wall, gold, 0.618, 1.285, 0.691, 0.099);
      for (let s of [-1, 1]) pot(wall, 1.861 * s, 0, 0.71, 1.43);
    }
    bake(wall);
  }
  // Bed, patchwork quilt, nightstand and lamp.
  box(staticG, wood, -5.14, 0.34, 2.58, 2.5, 0.63, 3.61);
  box(staticG, cream, -5.14, 0.69, 2.58, 2.427, 0.312, 3.47);
  box(staticG, beam, -5.14, 0.714, 4.294, 2.566, 1.39, 0.183);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      box(
        staticG,
        [blue, "#365f94", "#5e8bce", "#436eb7"][(i * 2 + j) % 4],
        -6.091 + i * 0.63,
        0.812,
        1.256 + j * 0.799,
        0.643,
        0.217,
        0.812,
      );
  for (let s of [-1, 1]) {
    egg(staticG, white, -5.14 + s * 0.559, 0.93, 3.726, 0.544, 0.199, 0.416);
    box(staticG, gold, -5.14, 0.933, 2.916 + s * 0.1, 2.504, 0.012, 0.066);
  }
  block(-5.14, 2.58, 2.56, 3.68);
  box(staticG, wood, -5.14, 0.486, -0.066, 1.41, 0.962, 1.114);
  cyl(staticG, beam, -5.14, 1.235, 0, 0.053, 0.181, 0.58);
  cyl(staticG, "!#ffc86f", -5.14, 1.596, 0, 0.273, 0.45, 0.495);
  block(-5.14, -0.06, 1.41, 1.114);
  rug(staticG, -2.536, 2.382, 2.106, 3.873, "#bd4941");
  rug(staticG, 0.05, -3.6, 2.897, 2.07, "#297473");
  // Bookshelves and lounge.
  couch(staticG, -4.331, -4.45);
  block(-4.331, -4.45, 3, 0.98);
  pot(staticG, -6.427, 0, -4.583, 1.45);
  rug(staticG, -4.243, -2.855, 4.1, 1.99, "#c65732");
  box(staticG, wood, 3.842, 1.382, 5.37, 3, 2.76, 0.623);
  block(3.842, 5.37, 3, 0.623);
  for (let j = 0; j < 4; j++) {
    box(staticG, beam, 3.842, 0.17 + j * 0.657, 5.018, 3.114, 0.101, 0.13);
    for (let i = 0; i < 12; i++)
      box(
        staticG,
        [blue, "#b74541", gold, leaf, cream][(i + 3 * j) % 5],
        2.571 + i * 0.227,
        0.449 + j * 0.657,
        5.01,
        0.195,
        0.418 + 0.089 * sin(i + j),
        0.083,
      );
  }
  // Kitchen.
  for (let x of [2.831, 4.42, 6.013]) {
    box(staticG, "#327174", x, 0.592, -4.881, 1.551, 1.186, 1.271);
    box(staticG, cream, x, 1.202, -4.881, 1.61, 0.111, 1.378);
    box(staticG, "#9acab6", x, 0.6, -4.234, 1.35, 0.967, 0.054);
    box(staticG, gold, x, 0.988, -4.15, 0.342, 0.053, 0.092);
  }
  block(4.42, -4.881, 4.74, 1.34);
  pot(staticG, 6, 1.239, -4.855, 0.861);
  cyl(staticG, wood, 4.359, 1.421, -4.771, 0.371, 0.259, 0.312);
  for (let i = 0; i < 4; i++)
    egg(
      staticG,
      i % 2 ? "#d12f27" : gold,
      4.32 + 0.189 * sin(2 * i),
      1.606,
      -4.772 + 0.143 * cos(i * 2),
      0.142,
    );
  for (let x of [2.337, 3.289])
    cyl(staticG, iron, x, 1.284, -4.818, 0.231, 0.231, 0.064);
  cyl(staticG, wood, 4.225, 0.962, -0.727, 1.3, 1.3, 0.143, 28);
  cyl(staticG, beam, 4.225, 0.469, -0.727, 0.172, 0.271, 0.926);
  block(4.225, -0.727, 2.25, 2.23);
  pot(staticG, 4.225, 1.034, -0.727, 0.861);
  for (let s of [-1, 1]) {
    cyl(staticG, wood, 4.22, 0.367, -0.727 + s * 1.746, 0.197, 0.224, 0.707);
    cyl(
      staticG,
      "#a53739",
      4.22,
      0.717,
      -0.727 + s * 1.746,
      0.413,
      0.413,
      0.146,
    );
    block(4.22, -0.727 + s * 1.746, 0.701, 0.701);
  }
  pot(staticG, 6.3, 0, 3.95, 2);
  bake(staticG);
  const ball = node(root, -3.36, 0.27, -2.62);
  egg(ball, "#ec4827", 0, 0, 0, 0.211);
  for (let s of [-1, 1])
    ring(ball, "!#ffe264", 0, s * 0.074, 0, 0.199, 0.022).rotation.x = half;
  ring(ball, "#fffacc", 0, 0, 0, 0.207, 0.015);
  bake(ball);
  let lampLight = new T.PointLight(0xffaa4c, 6, 5, 2);
  lampLight.position.set(-5.14, 1.938, 0);
  root.add(lampLight);
  return {
    root,
    solid,
    ball,
    update(t, cam) {
      for (let { wall, yaw, dist } of walls)
        wall.visible = -(cam.x * sin(yaw) + cam.z * cos(yaw)) < dist - 0.66;
    },
  };
}
function house(g, x, z, ang, w, d, h, wall, roof) {
  const p = node(g, x, 0, z);
  p.rotation.y = ang;
  box(p, wall, 0, h / 2, 0, w, h, d);
  box(p, slate, 0, 0.271, 0, w + 0.187, 0.511, d + 0.187);
  for (let s of [-1, 1]) {
    for (let k of [-1, 1])
      box(
        p,
        beam,
        s * (w / 2 - 0.054),
        h / 2,
        k * (d / 2 - 0.036),
        0.16,
        h,
        0.161,
      );
    const f = node(p, 0, 0, (s * d) / 2);
    if (s < 0) f.rotation.y = Math.PI;
    for (let j of [-1, 1]) {
      panes(f, w * 0.323 * j, 1.772, 0, 1.01, 1.422);
      if (h > 4.3) panes(f, w * 0.323 * j, 4.357, 0, 1.087, 1.368);
      box(f, wood, w * 0.323 * j, 0.967, 0.164, 1.294, 0.273, 0.334);
      for (let i = -2; i <= 2; i++) {
        rock(
          f,
          leaf,
          w * 0.323 * j + 0.241 * i,
          1.139,
          0.23,
          0.201,
          0.164,
          0.195,
        );
        rock(
          f,
          i % 2 ? "#fc578c" : "#fafe90",
          w * 0.323 * j + 0.221 * i,
          1.216,
          0.318,
          0.09,
        );
      }
    }
    box(f, beam, 0, 1.375, 0.053, 1.622, 2.763, 0.257);
    box(f, wood, 0, 1.3, 0.192, 1.38, 2.615, 0.123);
    box(f, cream, 0, 2.052, 0.264, 0.571, 0.571, 0.08).rotation.z = 0.785;
    egg(f, gold, 0.454, 1.113, 0.317, 0.094);
    if (h > 4.3) {
      panes(f, 0, 4.337, 0, 1.31, 1.594);
      box(f, beam, 0, 3.219, 0.135, w + 0.127, 0.192, 0.29);
      for (let i = -4; i <= 4; i++)
        box(f, wood, i * 0.204, 3.89, 0.715, 0.061, 0.891, 0.061);
      for (let y of [3.461, 4.318])
        box(f, wood, 0, y, 0.719, 1.846, 0.093, 0.094);
      box(f, wood, 0, 3.431, 0.389, 1.914, 0.138, 0.781);
    }
    let a = node(p, s * w * 0.5, 0, 0);
    a.rotation.y = s * half;
    for (let j of [-1, 1]) {
      panes(a, j * d * 0.238, 1.9, 0.02, 0.95, 1.313);
      if (h > 4.3) panes(a, j * d * 0.238, 4.3, 0.02, 0.95, 1.36);
    }
    // Gable ends and ridge beams.
    const pitch = Math.atan2(2.05, d / 2 + 0.41);
    for (let i = 0; i < 10; i++)
      box(
        a,
        wall,
        0,
        h + 0.1 + i * 0.193,
        -0.092,
        d * (1 - i / 10),
        0.202,
        0.245,
      );
    box(a, beam, 0, h + 0.84, 0, 0.16, 1.83, 0.16);
    const b = node(p, 0, h + 1.01, (s * (d / 2 + 0.41)) / 2);
    b.rotation.x = pitch * s;
    const L = Math.hypot(d / 2 + 0.41, 2.05);
    box(b, beam, 0, -0.106, 0, w + 0.8, 0.169, L + 0.11);
    for (let j = 0; j < 11; j++)
      box(
        b,
        roof,
        0,
        0.028,
        0.5 * s * L * (1 - (j + 0.5) / 5.5),
        w + 0.786,
        0.148,
        L / 10.1,
      ).rotation.x = -0.139 * s;
    for (let i = 0; i < 14; i++)
      box(
        b,
        roof,
        ((i + 0.5) / 14 - 0.5) * (w + 0.797),
        0.114,
        0,
        0.097,
        0.077,
        L,
      );
    for (let k of [-1, 1])
      box(b, cream, (w / 2 + 0.398) * k, 0.008, 0, 0.137, 0.24, L + 0.12);
  }
  box(p, roof, 0, h + 2.145, 0, w + 1, 0.233, 0.231);
  box(p, wall, -w * 0.286, h + 1.85, -0.846, 0.742, 2.51, 0.757);
  box(p, beam, -w * 0.286, h + 3.1, -0.846, 0.859, 0.215, 0.86);
}
function tree(g, x, z, s, r, pink) {
  const a = node(g, x, 0, z);
  a.scale.setScalar(s);
  cyl(a, wood, 0, 1.432, 0, 0.16, 0.36, 2.842, 8);
  const col = pink
    ? ["#b24979", "#ef739d", "#ff99ae", "#ffb6c3"]
    : ["#287248", "#509931", "#80b833", "#a2cc45"];
  for (let j = 0; j < 3; j++) {
    let X = sin(2.1 * j),
      Z = cos(2.1 * j);
    rod(a, wood, [0, 1.36, 0], [X, 3.29, Z], 0.18, 0.084);
    rock(a, col[0], X * 0.681, 3.23, Z * 0.681, 1.35, 0.989, 1.24, 1);
  }
  for (let j = 0; j < 15; j++) {
    let ang = r() * tau,
      y = r() * 1.93,
      d = r() * 1.023 + (2 - y) * 0.267;
    const b = rock(
      a,
      col[1 + Math.floor(y * 1.53)],
      sin(ang) * d,
      3.34 + y,
      cos(ang) * d,
      1.29 - r() * 0.38,
      0.741 + r() * 0.36,
      1.312,
      1,
    );
    b.rotation.y = r() * 4;
  }
}
function fountain(g) {
  const p = node(g);
  for (let [y, rad, c, h] of [
    [0.09, 2.396, slate, 0.18],
    [0.24, 2.211, cream, 0.165],
    [0.382, 2.113, "#b79f97", 0.311],
    [0.565, 2.141, cream, 0.17],
    [0.666, 1.929, "#0dadf1", 0.082],
    [0.946, 0.647, cream, 0.653],
    [1.459, 0.281, slate, 1.06],
    [1.703, 0.971, cream, 0.181],
    [1.799, 0.849, "!#52e9ff", 0.124],
    [2.118, 0.2, gold, 0.64],
  ])
    cyl(p, c, 0, y, 0, rad, rad, h, 32);
  for (let i = 0; i < 8; i++) {
    let a = (i * tau) / 8,
      X = cos(a),
      Z = sin(a);
    for (let j = 0; j < 7; j++) {
      const v = (u) => [
        X * (0.29 + 1.36 * u),
        1.903 + 1.822 * u - 3.003 * u * u,
        Z * (0.29 + 1.36 * u),
      ];
      rod(p, "!#87edff", v(j / 7), v((j + 1) / 7), 0.035);
    }
    egg(p, "!#c6faff", X * 1.66, 0.731, Z * 1.66, 0.178, 0.042, 0.198);
  }
}
function tower(g, x, z) {
  const a = node(g, x, 0, z);
  box(a, cream, 0, 5, 0, 4.25, 10, 4.25);
  for (let i = 0; i < 4; i++) {
    const s = node(a);
    s.rotation.y = i * half;
    box(s, wood, -2, 5, 2, 0.24, 10, 0.25);
    box(s, beam, 0, 7.441, 2.151, 3.031, 3.041, 0.148);
    const c = cyl(s, white, 0, 7.457, 2.27, 1.32, 1.32, 0.178, 32);
    c.rotation.x = half;
    ring(s, gold, 0, 7.457, 2.388, 1.344, 0.068);
    for (let j = 0; j < 12; j++)
      box(
        s,
        beam,
        sin(j * 0.5236) * 1.077,
        7.457 + cos(j * 0.5236) * 1.077,
        2.393,
        0.07,
        0.211,
        0.041,
      ).rotation.z = -j * 0.5236;

    rod(s, beam, [0, 7.457, 2.397], [-0.328, 6.951, 2.397], 0.09, 0.045);
    panes(s, 0, 3.278, 2.179, 1.247, 2.151);
  }
  for (let y of [5.17, 9.59, 10]) box(a, wood, 0, y, 0, 4.577, 0.272, 4.577);
  cyl(a, blue, 0, 12.052, 0, 0.203, 3.67, 4.25, 4).rotation.y = 0.785;
  rod(a, gold, [0, 13.7, 0], [0, 15.6, 0], 0.087);
  gem(a, "!#fff195", 0, 15.474, 0, 0.27, 0.483);
  box(a, "#f04c39", 0.766, 15, 0, 1.42, 0.608, 0.05);
}

export function town(parent) {
  const root = node(parent),
    g = node(root),
    solid = [],
    r = seed(701);
  const occluders = [];
  const piece = (x, z, w, d, draw) => {
    let obj = node(root);
    draw(obj);
    bake(obj);
    occluders.push({ obj, x, z, w, d });
  };
  const block = (x, z, w, d, tall = false) =>
    solid.push({ x, z, w: w / 2, d: d / 2, tall });
  surface(root, textile("grass", [125, 125]), 532, 532, -0.047);
  // Tile matching paths and circular plaza.
  let cobble = textile("stone", [1, 1]);
  cobble.map.repeat.set(8, 8);
  let plaza = cyl(root, cobble, 0, -0.054, 0, 7.51, 7.53, 0.12, 64);
  ring(g, cream, 0, 0.014, 0, 7.374, 0.12).rotation.x = half;
  const pathStone = textile("stone", [2, 10]),
    laneStone = textile("stone", [1.42, 5.2]);
  for (let i = 0; i < 4; i++) {
    let a = node(root);
    a.rotation.y = i * half;
    surface(a, pathStone, 4, 19, -0.009, 0, 15);
    for (let s of [-1, 1]) {
      let side = node(g);
      side.rotation.y = i * half;
      box(side, "#f8dfb0", 2.064 * s, 0.017, 15, 0.181, 0.109, 19);
    }
  }
  for (let x of [-13.06, 13.06])
    for (let z of [-12.282, 11.88])
      surface(root, laneStone, 2.711, 10.55, -0.018, x, z);
  // The historical plaza is a pedestrian island within the new city.
  for(let x of [-27.9,27.9]){
    surface(root,textile("stone",[1,9]),3.2,61,-.008,x,0);
  }
  for(let z of [-28.0,28.0])surface(root,textile("stone",[14,1]),59,3.3,-.008,0,z);
  fountain(g);
  block(0, 0, 3.922, 3.922);
  const diamond = node(root, 0, 2.974, 0);
  gem(diamond, "#0de9ff", 0, 0, 0, 0.32, 0.623);
  ring(diamond, "!#fff2a4", 0, 0, 0, 0.519, 0.021).rotation.x = 0.91;
  glow(diamond, 0x62e7ff, 0, 0, 0, 2);
  const mist = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.052),
    new T.MeshBasicMaterial({ color: 0xbcfaff }),
    36,
  );
  const instance = new T.Matrix4();
  root.add(mist);
  mist.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2.5);
  const palette = ["#ffe3af", "#ffd3ae", "#ffe9cd", "#f7b686", "#aedbcd"],
    roofs = ["#c54f36", "#335a91", "#dc653d", "#315989", "#a84536"];
  const homes = [
    [0, 20.8, 2, 7, 6, 5.4],
    [-8.25, 17.7, 2, 6, 5, 4.99],
    [8.2, 18.2, 2, 6.6, 5.2, 3.58],
    [-9.57, 10.6, 2, 5, 4.81, 3.54],
    [9.5, 10.6, 2, 5, 5, 5.47],
    [-10, -10.6, 0, 5, 5, 5.44],
    [8.975, -11.41, 0, 5.7, 5.225, 3.586],
    [-8, -19.611, 0, 7, 5.4, 5.46],
    [7, -19.36, 0, 6, 5.01, 5.44],
    [-23, 9, 1, 6, 4, 5.4],
    [-23, -4, 1, 6, 4, 3.51],
    [23, 1, -1, 7, 5, 5.57],
    [23, -10, -1, 6, 4.9, 3.574],
  ];
  homes.forEach(([x,z,rot,w,d,h],i)=>{
    if(i===0||i===4){
      piece(x,z,(rot%2?d:w)/2+.93,(rot%2?w:d)/2+.93,j=>house(j,x,z,rot*half,w,d,h,palette[i%5],roofs[(i*3)%5]));
      block(x,z,rot%2?d:w,rot%2?w:d,true);
    }else {
      // The first view of Lumaria is now an urban plaza framed by tall apartment buildings.
      building(root,solid,occluders,x,z,rot%2?d:w,rot%2?w:d,9.8+(i%4)*3.5,i%4);
    }
  });
  piece(0, -21.6, 2.5, 2.5, (o) => tower(o, 0, -21.6));
  block(0, -21.6, 4.47, 4.47, true);
  // The stopped clock advances by one minute once the seven cores are restored.
  const needles = [];
  for (let i = 0; i < 4; i++) {
    const dial = node(root, 0, 7.457, -21.6);
    dial.rotation.y = i * half;
    const hand = node(dial, 0, 0, 2.41);
    rod(hand, beam, [0, 0, 0], [0, 1.017, 0], 0.071, 0.036);
    needles.push(hand);
  }
  const rotor = node(root, -18, 4.612, -17.53);
  cyl(g, cream, -18, 2.69, -19.24, 1.42, 2.3, 5.56, 12);
  cyl(g, "#c13f29", -18, 6.861, -19.24, 0.092, 1.781, 2.95, 12);
  block(-18, -19.24, 4.116, 4.116, true);
  for (let i = 0; i < 4; i++) {
    let b = node(rotor);
    b.rotation.z = i * half;
    box(b, wood, 0, 1.862, 0, 0.127, 3.729, 0.156);
    box(b, white, -0.343, 2.342, 0, 0.596, 2.433, 0.077);
    box(b, "#c85232", -0.343, 3.284, 0.046, 0.591, 0.22, 0.02);
  }
  cyl(rotor, gold, 0, 0, 0.078, 0.273, 0.273, 0.54, 12).rotation.x = half;
  bake(rotor);
  // Produce stall, awning and goods.
  const stall = node(root, -14.4, 0, 2.3);
  occluders.push({ obj: stall, x: -14.4, z: 2.3, w: 1.65, d: 2.37 });
  stall.rotation.y = half;
  block(-14.4, 2.3, 2.6, 4.6, true);
  box(stall, wood, 0, 0.564, 0, 4.07, 1.16, 1.661);
  for (let i = -2; i <= 2; i++) {
    for (let j = 0; j < 7; j++)
      rock(
        stall,
        ["#ff6331", "#e7af18", "#87c74d", "#883d9a", "#ffb035"][i + 2],
        i * 0.763 + 0.179 * sin(j * 2.4),
        1.284 + r() * 0.186,
        0.323 * cos(j),
        0.174,
        0.157,
        0.187,
      );
    for (let j = 0; j < 2; j++) {
      let x = i * 0.877 + (j - 0.5) * 0.443,
        c = j ? cream : "#bd3e41";
      box(stall, c, x, 3.103, 0, 0.445, 0.177, 2.74).rotation.x = 0.163;
      egg(stall, c, x, 2.819, 1.334, 0.229, 0.327, 0.108);
    }
  }
  for (let s of [-1, 1])
    rod(stall, wood, [s * 2, 0, -0.583], [s * 2, 3.23, -0.583], 0.094);
  const trunks = [
    [-4, 13],
    [4.6, 14.27],
    [-5, 8.4],
    [5.4, 9.1],
    [-4.899, -9.626],
    [4.232, -9.292],
    [-15, -9],
    [-18, 14],
    [16, 16],
    [16, -13],
    [19, 6.4],
    [-19, -4.858],
    [13, -17],
    [-10, -14.529],
    [12.55, 5.696],
    [19.6, -4.284],
  ];
  trunks.forEach(([x, z], i) => {
    piece(x, z, 1.64, 1.64, (j) =>
      tree(j, x, z, 0.889 + 0.27 * r(), r, i % 4 === 0),
    );
    block(x, z, 0.625, 0.628);
  });
  for (let i = 0; i < 35; i++) {
    const a = (tau * i) / 35,
      x = sin(a) * 267,
      z = cos(a) * 267;
    if (i % 2 === 0) tree(g, x, z, 1.36 + r() * 0.808, r, false);
    rock(
      g,
      i % 2 ? "#548a63" : "#719c49",
      x,
      0.027,
      z,
      3.87,
      1.42 + r() * 2,
      4.4,
      1,
    );
  }
  for (const s of [-1, 1]) {
    for (let i = -252; i <= 252; i += 8) {
      for (let k = 0; k < 2; k++) {
        let a = node(g);
        a.rotation.y = k * half;
        box(a, wood, i, 0.486, s * 257, 0.206, 0.967, 0.185);
        box(a, "#a56440", i + 4, 0.765, s * 257, 8, 0.145, 0.107);
        box(a, "#9b533e", i + 4, 0.35, s * 257, 8, 0.148, 0.13);
      }
    }
    for (let z of [-15, -6.844, 6.774, 12.759]) {
      piece(s * 2.79, z, 0.39, 0.39, (j) => lamp(j, s * 2.79, z));
      block(s * 2.79, z, 0.359, 0.359);
    }
    for (let x of [-11.4, -7.64, 8.178, 16.8])
      piece(x, 2.91 * s, 0.39, 0.39, (j) => lamp(j, x, 2.91 * s));
    for (let x of [-13.69, 13.36])
      for (let z of [-17, 17]) {
        let b = node(g, x, 0, z);
        b.rotation.y = s * half;
        box(b, beam, 0, 0.278, 0, 2.041, 0.248, 0.769);
      }
    // Bunting above the streets.
    for (let z of [-14.2, 11.62]) {
      const y = (x) => 4.125 + 0.029 * x * x;
      rod(g, wood, [s * 5.59, 0, z], [s * 5.59, 5.19, z], 0.071);
      for (let j = 0; j < 7; j++) {
        let x = s * (j + 0.5) * 0.79;
        rod(
          g,
          iron,
          [x - s * 0.4, y(x - s * 0.4), z],
          [x + s * 0.4, y(x + s * 0.4), z],
          0.019,
        );
        cyl(
          g,
          ["#d72c44", "#3373bd", "#efb52b", "#427678"][j % 4],
          x,
          y(x) - 0.343,
          z,
          0.319,
          0.015,
          0.654,
          4,
        ).scale.z = 0.3;
      }
    }
  }
  bake(stall);
  // Small field wildflowers, grass clumps and garden bushes.
  for (let i = 0; i < 630; i++) {
    let x = (r() - 0.5) * 46,
      z = (r() - 0.5) * 46;
    if (
      Math.abs(x) < 2.312 ||
      Math.abs(z) < 2.348 ||
      Math.hypot(x, z) < 7.8 ||
      Math.abs(Math.abs(x) - 13) < 1.38
    )
      continue;
    let color = ["#fff9da", "#ffe34d", "#ff80a2", "#f2faff"][i % 4],
      s = 0.09 + 0.104 * r();
    for (let j = -1; j <= 1; j++)
      rod(
        g,
        j === 1 ? "#c3da47" : "#5caa42",
        [x, 0, z],
        [x + j * s, s * 1.38, z + 0.078 * j],
        s * 0.37,
        0,
        4,
      );
    if (i % 2) rock(g, color, x, 0.237, z, 0.1, 0.069, 0.099);
  }
  for (let [x, z] of trunks)
    for (let i = 0; i < 4; i++) {
      const dx = x + 0.751 * sin(i * 2),
        dz = z + 0.781 * cos(i * 2);
      rock(
        g,
        i % 2 ? "#76b447" : "#52913c",
        dx,
        0.307,
        dz,
        0.75,
        0.568,
        0.638,
        1,
      );
      for (let j = 0; j < 4; j++)
        rock(
          g,
          i % 2 ? "#fbea7e" : "#ff8b92",
          dx + 0.365 * sin(j * 1.57),
          0.69,
          dz + 0.366 * cos(j * 1.57),
          0.114,
        );
    }
  // Lantern street, banners by the tower.
  for (let x of [-3.215, 3.215]) {
    cyl(g, beam, x, 2.392, -18, 0.081, 0.089, 4.79);
    gem(g, gold, x, 4.859, -18, 0.11, 0.201);
    box(g, gold, x, 4.49, -18, 1.628, 0.108, 0.115);
    box(g, "#5b36a8", x, 3.529, -17.886, 1.286, 1.847, 0.061);
    box(g, gold, x, 3.513, -17.837, 0.661, 0.658, 0.035).rotation.z = 0.785;
    box(g, "#4071d8", x, 3.513, -17.816, 0.499, 0.499, 0.029).rotation.z =
      0.785;
  }
  const cityUpdate = district(root, g, solid, occluders);
  const urbanUpdate = urban(root, solid, occluders);
  bake(g);
  // Soft shadows under the silhouettes still ground the scene without a shadow map.
  const shadeMap = tex(96, (ctx) => {
    const gr = ctx.createRadialGradient(48, 48, 3, 48, 48, 48);
    gr.addColorStop(0, "#180a34cb");
    gr.addColorStop(0.54, "#23123886");
    gr.addColorStop(1, "#23123800");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 96, 96);
  });
  const shadeMat = new T.MeshBasicMaterial({
    map: shadeMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.57,
  });
  const shadows = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-half),
    shadeMat,
    solid.length,
  );
  solid.forEach(({ x, z, w, d, tall }, i) => {
    const tree = w > 0.26 && w < 0.38;
    const scale = tree ? 5.1 : Math.max(1.36, w * 3.33);
    instance.makeScale(scale, 1, tree ? 4.7 : Math.max(1.27, d * 3.25));
    instance.setPosition(
      x + (tree ? 0.414 : tall ? 0.47 : 0),
      0.015,
      z - (tree ? 0.39 : tall ? 0.384 : 0),
    );
    shadows.setMatrixAt(i, instance);
  });
  root.add(shadows);
  const treasure = chests.map(([x, z]) => {
    let a = node(root, x, 0, z);
    box(a, wood, 0, 0.386, 0, 1.123, 0.68, 0.79);
    cyl(a, wood, 0, 0.724, 0, 0.392, 0.392, 1.121, 10).rotation.z = half;
    for (let s of [-1, 1]) {
      box(a, gold, s * 0.39, 0.423, 0, 0.081, 0.78, 0.833);
      ring(a, gold, s * 0.39, 0.731, 0, 0.396, 0.042).rotation.y = half;
    }
    box(a, gold, 0, 0.677, 0, 1.159, 0.085, 0.811);
    gem(a, "!#82fdf7", 0, 0.662, 0.433, 0.121, 0.155);
    glow(a, 0xf8ce4a, 0, 1, 0, 2);
    bake(a);
    return a;
  });
  return {
    root,
    solid,
    occluders,
    treasure,
    update(t, cam, S) {
      cityUpdate(S, t);
      if (S) urbanUpdate(S, t);
      for (const hand of needles) {
        hand.visible = occluders[homes.length].obj.visible;
        hand.rotation.z = (-(S?.p?.journey?.homecoming ? 8 : 7) * tau) / 60;
      }
      rotor.rotation.z = t * 0.389;
      diamond.rotation.y = t * 1.267;
      diamond.position.y = 3 + 0.15 * sin(t * 2);
      for (let i = 0; i < mist.count; i++) {
        let u = (t * 0.967 + i * 0.391) % 1,
          a = i * 0.785398;
        instance.makeTranslation(
          (1.59 + 0.4 * u) * sin(a),
          0.68 + 0.46 * sin(u * Math.PI),
          cos(a) * (1.59 + 0.4 * u),
        );
        mist.setMatrixAt(i, instance);
      }
      mist.instanceMatrix.needsUpdate = true;
    },
  };
}
