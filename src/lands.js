import * as T from "../lib/three.module.min.js";
import {
  node,
  inkOutline,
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
  shade,
} from "./shapes.js";
import { vehicle, gateway, guardian, dragon, mascot } from "./models.js";
import { worlds, animals, seals, tracks, wild } from "./realms.js";
import { person } from "./actors.js";
const light = "!#89fffe",
  gold = "#ffbc43",
  ivory = "#f7e3bf",
  stone = "#aaa3a3",
  wood = "#5b2a25",
  dark = "#2a2449",
  half = Math.PI / 2,
  sides = [-1, 1];
let atlas;
export function loadSky(id, done) {
  if (!id) return;
  if (!atlas) {
    atlas = new T.TextureLoader().load("art/reinos.webp", done);
    atlas.colorSpace = T.SRGBColorSpace;
    atlas.userData.shared = true;
  }
  const g = new T.CylinderGeometry(83, 83, 108, 104, 1, true),
    uv = g.attributes.uv;
  // Alternate directions at the seams so that sky paintings wrap around the horizon.
  for (let i = 0; i < uv.count; i++) {
    const f = (uv.getX(i) + 0.125) * 4,
      v = uv.getY(i);
    const u = Math.abs((f % 2) - 1);
    uv.setXY(
      i,
      (((id - 1) % 3) + 0.005 + 0.99 * u) / 3,
      (1 - Math.floor((id - 1) / 3) + 0.005 + 0.99 * v) / 2,
    );
  }
  const m = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      side: T.BackSide,
      depthWrite: false,
      map: atlas,
      fog: false,
    }),
  );
  m.renderOrder = -4;
  return m;
}
function terrain(o, id, col) {
  const random = seed(87 + id);
  let map = tex(512, (ctx) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, 0, 512, 512);
    if (id === 1)
      for (let j = 0; j < 12; j++)
        for (let i = -1; i < 9; i++) {
          const x = i * 64 + (j % 2) * 32,
            y = (j * 512) / 12;
          ctx.beginPath();
          ctx.roundRect(x + 1, y + 1, 62, 40, 6);
          ctx.fillStyle = "hsl(28,31%," + (51 + random() * 12) + "%)";
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = "#ffe8c054";
          ctx.stroke();
        }
    if (id === 4)
      for (let n = 0; n < 32; n++) {
        ctx.beginPath();
        for (let j = 0; j <= 512; j += 4)
          ctx.lineTo(
            j,
            16 * n +
              17 * sin((j * tau) / 256 + n * 0.73) +
              9 * cos((j * tau) / 128 + n * 0.53),
          );
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#aaffff28";
        ctx.stroke();
      }
    for (let j = 0; j < 5500; j++) {
      ctx.fillStyle = j % 2 ? "#19132829" : "#fff9e222";
      ctx.fillRect(random() * 512, random() * 512, random() * 8, random() * 4);
    }
    for (let j = 0; j < 38; j++) {
      const x = random() * 512,
        y = random() * 512;
      ctx.fillStyle = j % 2 ? "#1713321a" : "#ffffff1a";
      ctx.beginPath();
      ctx.ellipse(x, y, 10 + random() * 21, 2 + random() * 8, random(), 0, tau);
      ctx.fill();
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(8, 8);
  let a = mesh(
    o,
    new T.PlaneGeometry(62, 62),
    new T.MeshLambertMaterial({ map }),
    0,
    -0.013,
    0,
  );
  a.rotation.x = -half;
  a.castShadow = false;
}
function battlement(p, x, z, size = 1) {
  const a = node(p, x, 0, z);
  a.scale.setScalar(size);
  cyl(a, stone, 0, 3.3, 0, 1.63, 1.96, 6.6, 10);
  for (let y of [1.04, 4.4, 6.25])
    cyl(a, "#65546a", 0, y, 0, 2.05, 2.05, 0.24, 10);
  for (let i = 0; i < 10; i++) {
    let b = node(a);
    b.rotation.y = (i * tau) / 10;
    box(b, ivory, 0, 6.76, 1.85, 0.741, 0.9, 0.463);
    box(b, dark, 0, 5.184, 1.719, 0.341, 1.093, 0.111);
  }
  cyl(a, "#8b1d2c", 0, 8.3, 0, 0.031, 1.88, 3.84, 10);
  rod(a, gold, [0, 9.92, 0], [0, 11.9, 0], 0.05);
  box(a, "#e43431", 0.992, 11.34, 0, 1.97, 0.958, 0.032);
}
function tavern(p, x, z, angle, n) {
  const a = node(p, x, 0, z);
  a.rotation.y = angle;
  const roof = ["#a13032", "#253d6c", "#69364b"][n % 3];
  box(a, "#e7b272", 0, 2.66, 0, 5.6, 5.31, 5.24);
  for (let s of sides) {
    for (let u of [-2.76, 0, 2.76])
      box(a, wood, u, 2.65, s * 2.61, 0.168, 5.36, 0.22);
    for (let u of [-2.51, 0, 2.51])
      box(a, wood, s * 2.76, 2.65, u, 0.205, 5.36, 0.2);
    for (let j = 0; j < 9; j++)
      box(
        a,
        ivory,
        0,
        5.4 + j * 0.318,
        2.55 * s,
        5.35 * (1 - j / 9),
        0.336,
        0.178,
      );
    box(a, wood, 0, 6.57, 2.672 * s, 0.138, 2.93, 0.222);
    box(a, wood, s * 1.56, 6.535, 0, 4.973, 0.22, 6.29).rotation.z = -s * 0.785;
    for (let j = 0; j < 10; j++)
      box(
        a,
        roof,
        s * (0.155 + j * 0.312),
        7.995 - j * 0.306,
        0,
        0.52,
        0.224,
        6.46,
      ).rotation.z = -s * 0.6;
    for (let y of [1.43, 4.054]) {
      box(a, wood, s * 1.64, y, 2.69, 1.33, 1.58, 0.174);
      box(a, "!#ffca68", s * 1.64, y, 2.8, 1.053, 1.32, 0.069);
      box(a, wood, s * 1.64, y, 2.85, 0.079, 1.391, 0.062);
      box(a, wood, s * 1.64, y, 2.85, 1.05, 0.097, 0.081);
    }
    rod(a, wood, [s * 0.158, 2.85, 2.831], [s * 1.1, 5.219, 2.831], 0.089);
  }
  for (let y of [0.292, 2.834, 5.272])
    box(a, wood, 0, y, 0, 5.94, 0.178, 5.633);
  box(a, wood, 0, 1.24, 2.808, 1.56, 2.51, 0.188);
  box(a, "#a16a40", 0, 1.19, 2.929, 1.303, 2.343, 0.084);
  box(a, stone, 1.719, 6.84, 1.482, 0.646, 3.15, 0.7);
  for (let i = -4; i <= 4; i++)
    box(
      a,
      i % 2 ? roof : ivory,
      i * 0.546,
      2.688,
      3.308,
      0.546,
      0.148,
      1.706,
    ).rotation.x = 0.242;
}
function scenery(root, id) {
  const rnd = seed(162 + id),
    w = worlds[id],
    g = node(root),
    rotors = [],
    glowC = "!" + w.color;
  terrain(root, id, w.ground);
  const glitter = id === 4 || id === 6;
  for (let i = 0; i < 4; i++) {
    const a = node(g);
    a.rotation.y = i * half;
    for (let j = -5; j <= 5; j++) {
      let x = j * 4.16,
        z = (id === 1 ? 22.91 : 26.37) + rnd() * 2.2;
      if (id === 1) {
        if (j % 2 === 0 && j !== 0)
          tavern(a, x, z + 0.7, Math.PI, Math.abs(j + i) % 3);
        else if (j === 0 && i === 2) {
          for (let s of sides) battlement(a, 4 * s, 24, 0.966);
          box(a, stone, 0, 3.777, 24, 6.1, 7.55, 2.6);
          box(a, wood, 0, 2.548, 22.645, 4.74, 5.071, 0.32);
          for (let k = -3; k <= 3; k++)
            box(a, gold, k * 0.611, 2.52, 22.41, 0.075, 5.063, 0.083);
        }
      } else if (id === 0) {
        rock(
          a,
          rnd() > 0.5 ? "#589c4b" : "#508140",
          x,
          1.2,
          z,
          3.88,
          2.62,
          3.59,
          1,
        );
        cyl(a, wood, x, 1.658, z, 0.22, 0.416, 3.36, 7);
        for (let k = 0; k < 3; k++)
          cyl(
            a,
            ["#225347", "#337042", "#59913d"][k],
            x,
            3.8 + 1.361 * k,
            z,
            0.023,
            2.47 - 0.467 * k,
            3.943,
            9,
          );
      } else if (id === 4) {
        if (j % 3 === 0) {
          cyl(a, "#adbca8", x, 3, z, 0.631, 0.792, 6.538, 9);
          for (let y of [0.549, 6.363])
            cyl(a, gold, x, y, z, 0.961, 1.072, 0.452);
        }
        rock(a, "#134d68", x, 0.46, z, 2.534, 1.496, 2.2, 1);
        for (let k = 0; k < 9; k++) {
          let c = ["#fe7671", "#ffaf4b", "#be6bd7"][k % 3];
          let u = x + 1.4 * sin(k),
            h = 1.33 + rnd() * 2.3;
          rod(
            a,
            c,
            [u, 0.05, z - 1.644],
            [u + 0.417 * sin(k), h, z - 1.58],
            0.118,
            0.081,
          );
          rod(
            a,
            c,
            [u, h * 0.6, z - 1.588],
            [u - 0.489 * sin(k), h * 0.91, z - 1.532],
            0.094,
            0.049,
          );
        }
      } else {
        const cold = id === 3 || id === 2;
        const c =
          id === 3
            ? "#90cbfa"
            : id === 2
              ? "#534988"
              : id === 6
                ? "#321644"
                : "#3b2641";
        let h = 1.84 + rnd() * (id === 3 ? 8.45 : 5.648);
        if (id === 3 || id === 6) {
          cyl(a, c, x, h * 0.33, z, 0.93, 1.595, h * 0.73, 5);
          gem(
            a,
            j % 3 ? c : glowC,
            x,
            h * 0.713,
            z,
            0.983,
            h * 0.47,
          ).rotation.z = (rnd() - 0.5) * 0.612;
        } else rock(a, c, x, -0.226, z, 2.863, 0.7 * h, 2.16, 1);
        if (id === 2 && j % 3 === 0) {
          let b = node(root, x, h + 4, (i % 2 ? 1 : -1) * z);
          b.rotation.z = rnd();
          rock(b, "#7d6b9b", 0, 0, 0, 1.371, 1.28, 1.655, 1);
          ring(b, glowC, 0, 0, 0, 2, 0.04);
          bake(b);
          rotors.push(b);
        }
        if (id === 5 || id === 6)
          for (let y = 0; y < 4; y++)
            rod(
              a,
              glowC,
              [x + sin(j + y), 0.04, 21 - y * 1.32],
              [x + sin(j + y + 1), 0.04, 21 - (y + 1) * 1.32],
              0.093,
              0.084,
              5,
            );
      }
    }
  }
  if (id === 1) {
    for (let s of sides) {
      battlement(g, s * 22.8, -22.8, 1.32);
      battlement(g, s * 22.8, 22.8, 1.14);
      box(g, stone, 0, 2.183, 26.4 * s, 45.5, 4.453, 1.335);
      for (let i = -13; i <= 13; i++)
        box(g, stone, i * 1.725, 4.48, 26.4 * s, 1.096, 1.359, 1.387);
    }
    for (let x of [-14.67, -7.26, 7.26, 14.67])
      for (let z of [-17.333, 17.333]) {
        rod(g, gold, [x, 0, z], [x, 5.51, z], 0.053);
        gem(g, gold, x, 5.53, z, 0.142, 0.341);
        box(g, "#ad1f2d", x + 0.771, 4.36, z, 1.465, 1.94, 0.049);
        gem(g, "!#ffd76a", x + 0.789, 4.35, z + 0.031, 0.284, 0.576);
      }
  }
  if (id === 0) {
    for (let j = 0; j < 4; j++) {
      let a = node(g);
      a.rotation.y = j * half;
      box(a, "#676c88", 0, -0.014, 10.5, 3.536, 0.034, 21);
      for (let k = 0; k < 10; k++)
        box(a, ivory, 0, 0.009, k * 2, 0.097, 0.016, 0.97);
    }
    const lab = node(root);
    lab.position.z = -1.7;
    for (let s of sides) {
      box(lab, "#566589", s * 3.108, 2.451, -19, 2.43, 5.02, 4.325);
      box(lab, light, s * 3.108, 3.641, -16.819, 1.81, 0.197, 0.048);
    }
    box(lab, dark, 0, 4.44, -18.756, 7.25, 1.23, 3.934);
    box(lab, light, 0, 4.337, -16.711, 2.631, 0.091, 0.121);
    bake(lab);
    root.userData.lab = lab;
  }
  // Concentric inlaid stone, with a distinct crest for each region.
  for (let r of [5.8, 6.091, 17.7, 18.12])
    ring(
      g,
      r < 6 || r === 17.7 ? "#938173" : glowC,
      0,
      0.014,
      0,
      r,
      0.038,
    ).rotation.x = half;
  for (let i = 0; i < 16; i++) {
    let c = node(g);
    c.rotation.y = (i * tau) / 16;
    box(c, gold, 0, 0.029, 5.935, 0.186, 0.039, 0.186).rotation.y = 0.785;
    if (i % 2 === 0)
      box(c, glowC, 0, 0.022, 17.96, 0.291, 0.025, 0.271).rotation.y = 0.785;
  }
  for (let i = 0; i < 222; i++) {
    let x = 39 * rnd() - 19.5,
      z = 39 * rnd() - 19.5;
    if (Math.hypot(x, z) < 9 || Math.min(Math.abs(x), Math.abs(z)) < 2.98)
      continue;
    if (id === 0) {
      rod(g, "#81bd44", [x, 0, z], [x + 0.19, 0.43, z], 0.107, 0.003);
      if (i % 3 === 0) rock(g, gold, x, 0.409, z, 0.101);
    } else if (id !== 1)
      rock(
        g,
        i % 6 ? w.ground : glowC,
        x,
        0,
        z,
        0.083 + rnd() * 0.133,
        0.039 + rnd() * 0.155,
        0.144,
      );
  }
  bake(g);
  return rotors;
}

function knight() {
  const o = node(),
    m = node(o);
  const iron = "#7c8ba4";
  cyl(m, "#49567e", 0, 0.976, 0, 0.464, 0.362, 0.851);
  egg(m, iron, 0, 1.702, 0, 0.466, 0.508, 0.443);
  box(m, dark, 0, 1.731, 0.348, 0.711, 0.152, 0.187);
  box(m, gold, 0, 1.638, 0.461, 0.073, 0.512, 0.056);
  egg(m, "#e7493a", 0, 2.158, -0.227, 0.079, 0.351, 0.557).rotation.x = -0.6;
  for (let s of sides) {
    egg(m, iron, 0.461 * s, 1.328, 0, 0.236);
    cyl(m, iron, s * 0.168, 0.375, 0, 0.154, 0.13, 0.717);
    box(m, dark, s * 0.173, 0.151, 0.112, 0.302, 0.325, 0.427);
  }
  cyl(m, gold, -0.49, 1.031, 0.341, 0.456, 0.456, 0.155, 10).rotation.x = half;
  cyl(m, "#3266ad", -0.49, 1.031, 0.426, 0.374, 0.374, 0.062, 10).rotation.x =
    half;
  gem(m, ivory, -0.49, 1.031, 0.49, 0.155, 0.293);
  gem(m, "!#b9efff", 0.642, 1.438, 0.407, 0.112, 0.797);
  box(m, gold, 0.642, 0.984, 0.418, 0.566, 0.097, 0.112);
  bake(m);
  o.userData.animate = (t) => {
    m.rotation.z = 0.097 * sin(t * 4);
    m.position.y = 0.092 * Math.abs(sin(t * 4));
  };
  return o;
}
function warnings(root) {
  const m = new T.MeshBasicMaterial({
    color: 0xff132f,
    side: T.DoubleSide,
    opacity: 0.48,
    transparent: true,
    depthWrite: false,
  });
  const strip = () => {
    let g = node(root);
    box(g, m, 0, 0, 0, 3.32, 0.024, 42);
    for (let s of sides) box(g, "!#ff3656", s * 1.634, 0, 0, 0.092, 0.067, 42);
    return g;
  };
  const beam = strip(),
    line = strip();
  line.rotation.y = half;
  const spot = node(root);
  cyl(spot, m, 0, 0, 0, 2.47, 2.47, 0.019, 32);
  ring(spot, "!#ff355e", 0, 0.017, 0, 2.47, 0.087).rotation.x = half;
  const wave = ring(root, "!#ff3753", 0, 0.26, 0, 1, 0.025);
  wave.rotation.x = half;
  return (w, p) => {
    beam.visible = ["beam", "cross"].includes(w?.kind);
    line.visible = w?.kind === "cross";
    spot.visible = w?.kind === "spot";
    wave.visible = w?.kind === "wave";
    if (!w) return;
    let u = w.life / w.duration;
    m.opacity = 0.23 + 0.38 * (1 - u);
    beam.position.set(w.x, 0.09, 0);
    line.position.set(0, 0.116, w.z);
    spot.position.set(w.x, 0.094, w.z);
    wave.position.set(p.x, 0.21, p.z);
    wave.scale.set(1 + u * 11, 1 + u * 11, 5);
  };
}
// The actual hidden laboratory is a separate interior, not a prop in the valley.
function laboratory(root) {
  const g = node(root),
    metal = "#515971",
    gray = "#313d50",
    cyan = "!#69e9de";
  terrain(root, 0, "#555c68");
  box(g, "#485061", 0, -0.045, 0, 43, 0.08, 43);
  for (let i = -20; i <= 20; i += 4) {
    box(g, "#687788", i, 0.008, 0, 0.047, 0.016, 42);
    box(g, "#687788", 0, 0.008, i, 42, 0.016, 0.047);
  }
  for (let a = 0; a < 4; a++) {
    const o = node(g);
    o.rotation.y = a * half;
    box(o, gray, 0, 3.6, -21, 44, 7.2, 1.1);
    box(o, metal, 0, 1, -20.39, 44, 2, 0.17);
    box(o, cyan, 0, 4.9, -20.32, 41, 0.085, 0.08);
    for (let j = -18; j <= 18; j += 6) {
      box(o, "#242d42", j, 3.1, -20.19, 0.53, 6.2, 0.6);
      box(o, "#788398", j, 3.07, -19.83, 0.31, 5.85, 0.08);
      box(o, "!#e6ae5d", j, 5.4, -19.75, 0.22, 0.28, 0.1);
    }
  }
  for (let x of [-15.4, 15.4])
    for (let z of [-13, 0, 13]) {
      cyl(g, "#424e69", x, 0.35, z, 1.82, 2.06, 0.7, 12);
      cyl(g, "#8eaaba", x, 1.4, z, 0.94, 1.04, 2.1, 12);
      const fluid = new T.MeshPhongMaterial({
        color: 0x63d8cc,
        transparent: true,
        opacity: 0.5,
        emissive: 0x143b38,
        depthWrite: false,
      });
      cyl(g, fluid, x, 1.7, z, 0.81, 0.81, 2.2, 16);
      ring(g, cyan, x, 2.92, z, 1, 0.08).rotation.x = half;
      box(g, "#1d2b41", x, 3.03, z, 2.2, 0.25, 2.2);
      glow(g, 0x59e0df, x, 2, z, 3.8, 0.43);
    }
  for (let r of [5.9, 6.2, 13.9])
    ring(g, r === 6.2 ? cyan : "#b7a777", 0, 0.015, -4, r, 0.064).rotation.x =
      half;
  for (let s of sides)
    for (let i = 0; i < 9; i++)
      box(
        g,
        i % 2 ? "#d6c96f" : "#34333d",
        s * 3.12,
        0.019,
        -12 + i * 2,
        0.22,
        0.019,
        0.94,
      );
  bake(g);
  return [];
}
function craftModel(sub = false, paint = "#72b8ef") {
  const o = node(),
    g = node(o);
  if (sub) {
    egg(g, paint, 0, 0.9, 0, 0.96, 0.72, 1.77);
    egg(g, "#246d87", 0, 1.02, 0.94, 0.81, 0.7, 0.82);
    egg(g, "#8ff7ff", 0, 1.06, 1.1, 0.63, 0.52, 0.64);
    cyl(g, "#293b56", 0, 1.62, -0.15, 0.31, 0.42, 0.45);
    rod(g, "#5cb8d0", [0, 1.7, -0.15], [0, 2.05, -0.15], 0.105);
    for (let s of sides) {
      egg(g, "#4f7495", s * 1.05, 0.84, -0.25, 0.53, 0.25, 1.05);
      egg(g, "!#fff0af", s * 0.64, 0.91, 1.23, 0.16, 0.16, 0.11);
    }
    for (let i = 0; i < 3; i++)
      ring(g, "!#66f8f2", 0, 0.9, -1.45 - i * 0.1, 0.39 - i * 0.08, 0.035);
  } else {
    egg(g, paint, 0, 0.75, 0, 0.69, 0.43, 1.77);
    egg(g, "#263c65", 0, 1.0, 0.32, 0.46, 0.39, 0.72);
    egg(g, "#63d3f6", 0, 1.12, 0.39, 0.39, 0.28, 0.57);
    for (let j of sides) {
      const wing = box(g, paint, j * 0.97, 0.72, -0.28, 1.59, 0.14, 1.63);
      wing.rotation.y = j * 0.33;
      egg(g, "#43547c", j * 0.69, 0.74, -1.12, 0.33, 0.34, 0.9);
      ring(g, "!#6dfbfa", j * 0.69, 0.74, -1.93, 0.25, 0.06);
      gem(g, "!#fece74", j * 1.64, 0.79, 0.04, 0.13, 0.24);
    }
    gem(g, "!#bafcff", 0, 0.78, 1.68, 0.22, 0.25);
  }
  bake(g);
  o.userData.animate = (t) => (g.position.y = 0.06 * sin(t * 5));
  return o;
}
export function land(parent, id, done, lab = false) {
  const root = node(parent),
    w = worlds[id],
    spin = lab ? laboratory(root) : scenery(root, id),
    sky = loadSky(id, done);
  if (sky) root.add(sky);
  const props = {},
    villagers = [],
    chains = [];
  function stand() {
    const o = node();
    cyl(o, stone, 0, 0.158, 0, 1.02, 1.19, 0.336, 8);
    cyl(o, dark, 0, 0.55, 0, 0.715, 0.793, 0.495, 8);
    cyl(o, gold, 0, 0.833, 0, 0.97, 0.802, 0.193, 8);
    return o;
  }
  const add = (k, o) => {
    props[k] = o;
    root.add(o);
    return o;
  };
  const boss = add("boss", inkOutline(guardian(id))),
    gate = add("gate", gateway(w.color));
  const finalAura=node(root), auraRings=[];
  for(let i=0;i<3;i++){let o=ring(finalAura,"!#e28fff",0,2,0,2.6+i*.46,.035);o.rotation.x=.5+i*.9;auraRings.push(o);}
  glow(finalAura,0xca6fff,0,2.1,0,7,.43);finalAura.visible=false;
  const raiders=id===5?[0,3,6].map((n,i)=>add("raider"+i,inkOutline(guardian(n)))):[];
  if(id===4){
    const memory=add("origin",stand());gem(memory,"!#c083ff",0,1.7,0,.62,.97);
    ring(memory,"!#bdfcff",0,1.7,0,.83,.055);glow(memory,0xc77dff,0,1.7,0,4,.61);bake(memory);
  }
  if(id===5||id===6){
    const landmark=node(root,0,0,-22.5);
    for(let side of [-1,1]){
      const col=id===5?"#60404e":"#4f377e";
      box(landmark,col,side*9,4.5,0,4.2,9,4);
      for(let n=0;n<4;n++)box(landmark,n%2?"#c78654":"#2a2548",side*9,2+n*2,0,4.5,.29,4.25);
      gem(landmark,id===5?"!#ffb351":"!#b5a4ff",side*9,10,0,.92,1.65);
      glow(landmark,id===5?0xff8346:0xa45cff,side*9,10,0,5,.59);
      for(let n=0;n<4;n++){const x=side*(3.2+n*2.15);rod(landmark,id===5?"!#fdb648":"!#bc8bff",[x,2.8,0],[x+side*.7,6.8,-.1],.06)}
    }
    for(let i=0;i<7;i++){
      const a=i*tau/7;const r=10.5;
      ring(landmark,"!"+worlds[i].color,Math.sin(a)*r,11+Math.cos(a)*3,Math.cos(a)*4,1.45,.065).rotation.y=a;
    }
    bake(landmark);
    if(id===5){
      const forge=add("fusion",stand());cyl(forge,"#b85f39",0,1.0,0,1.14,1.16,.35,12);
      for(let i=0;i<2;i++){gem(forge,i?"!#ffe447":"!#ff6e38",i?.52:-.52,1.74,0,.40,.72);glow(forge,i?0xffdb64:0xff8247,i?.52:-.52,1.74,0,2,.6)}
      ring(forge,"!#ffeda5",0,1.65,0,1.04,.048).rotation.x=half;bake(forge);
    }else{
      const end=add("ending",stand());for(let i=0;i<7;i++){const a=i*tau/7;gem(end,"!"+worlds[i].color,1.08*sin(a),1.85,1.08*cos(a),.23,.43);}
      gem(end,"!#f8d99e",0,2.05,0,.44,.95);glow(end,0xd9b4ff,0,2,0,5,.66);bake(end);
    }
  }
  const mob =
    id === 0
      ? animals.map((a) => {
          let o = mascot(a);
          root.add(o);
          return o;
        })
      : [];
  const extras = [];
  if (id >= 2 && id <= 4) {
    const ship = id === 2,
      sub = id === 4;
    if (ship || sub) {
      add("craftRide", craftModel(sub, sub ? "#c6aa5a" : "#8bb9ee"));
      add("craftRide1", craftModel(sub, "#3bdab8"));
      add("craftRide2", craftModel(sub, "#daa65f"));
    }
    const npc = add(
      "xelorian",
      person({ skin: 2, hair: 3, scarf: 2, look: 2 }, 0),
    );
    npc.scale.setScalar(1.1);
    const demon = add("zarkhion", guardian(6));
    demon.scale.setScalar(1.25);
    const base = node(root);
    if (id === 2) {
      for (let i = 0; i < 3; i++) {
        const a = node(base, [-17, 17, -17][i], 0, [-13, -13, 13][i]);
        cyl(a, "#657aa1", 0, 0.3, 0, 2.25, 2.52, 0.6, 16);
        egg(a, "#8cabc9", 0, 1.15, 0, 1.8, 1.15, 1.8);
        ring(a, "!#86fddc", 0, 1.15, 0, 1.78, 0.045).rotation.x = half;
        rod(a, "#8cabc9", [0, 1.9, 0], [0, 3.5, 0], 0.09);
        gem(a, "!#aef7ff", 0, 3.6, 0, 0.2, 0.35);
        bake(a);
        extras.push(a);
      }
    }
    if (id === 3 || id === 4) {
      for (let i = 0; i < 8; i++) {
        const a = node(root, ((i % 4) - 1.5) * 11, 0, i < 4 ? -23 : 23);
        const col = id === 3 ? "#b3e0ec" : "#6599b0";
        box(a, col, 0, 2.7, 0, 6.4, 5.4, 4.9);
        if (id === 3)
          cyl(a, "#e1f6ff", 0, 6.54, 0, 0.28, 4.18, 2.85, 4).rotation.y =
            Math.PI / 4;
        else egg(a, "#77c0cc", 0, 5.07, 0, 3.35, 2.2, 2.65);
        for (let x of [-1.9, 1.9])
          for (let y of [1.9, 3.9])
            box(a, "!#7fe3ee", x, y, i < 4 ? 2.52 : -2.52, 0.99, 0.95, 0.08);
        box(a, "#3e597a", 0, 1.25, i < 4 ? 2.55 : -2.55, 1.72, 2.5, 0.11);
        bake(a);
      }
    }
  }
  const pickups = Array.from({ length: 3 }, (_, i) => {
    const a = node(root),
      c = ["#86eeff", "#ba8aff", "#e9b474"][i];
    const animal = mascot({
      color: c,
      species: ["zorro", "nube", "liebre"][i],
    });
    a.add(animal);
    const module = node(a);
    cyl(module, "#4d6284", 0, 0.35, 0, 0.83, 1.03, 0.7, 8);
    gem(module, "!" + c, 0, 1.25, 0, 0.44, 0.8);
    ring(module, "!" + c, 0, 0.71, 0, 0.8, 0.055).rotation.x = half;
    bake(module);
    return { a, animal, module };
  });
  if (id === 1) {
    const princess = add(
      "lysera",
      person({ hair: 2, skin: 0, look: 1, scarf: 4 }),
    );
    const tiara = node(princess, 0, 1.957, 0);
    cyl(tiara, gold, 0, 0, 0, 0.365, 0.358, 0.108);
    for (let i = 0; i < 7; i++)
      gem(
        tiara,
        gold,
        0.298 * sin((tau * i) / 7),
        0.041,
        0.298 * cos((tau * i) / 7),
        0.119,
        0.221,
      );
    bake(tiara);
    add("dragon", dragon());
    add("knight", knight());
    add("king", node());
    const k = props.king;
    cyl(k, dark, 0, 0.671, 0, 0.641, 0.86, 1.31, 8);
    box(k, ivory, 0, 1.623, 0, 0.836, 0.63, 0.152);
    gem(k, "!#ff4149", 0, 1.531, 0.095, 0.126, 0.131);
    ring(k, gold, 0, 2.33, 0, 0.414, 0.048);
    bake(k);
    add("mount", dragon());
    for (let i = 0; i < 3; i++) {
      const c = node(props.dragon, 0, 1.22, 0);
      chains.push(c);
      c.rotation.z = ((i - 1) * Math.PI) / 3;
      ring(c, dark, 0, 0, 0, 1.54, 0.115);
      ring(c, "!#ad6eff", 0, 0, 0.08, 1.54, 0.053);
      gem(c, "!#cc98ff", 0, 1.54, 0.086, 0.166, 0.29);
      bake(c);
    }
    const mast = add("banner", stand());
    rod(mast, gold, [0, 0.938, 0], [0, 4.141, 0], 0.054);
    box(mast, "#c12c41", 0.75, 3.126, 0, 1.52, 1.351, 0.06);
    gem(mast, "!#ffe46a", 0.77, 3.12, 0.03, 0.32, 0.53);
    gem(mast, gold, 0, 4.2, 0, 0.19, 0.32);
    bake(mast);
    const altar = add("evolve", stand());
    for (let i = 0; i < 9; i++)
      gem(
        altar,
        i % 2 ? "!#ffcd39" : "!#ff5319",
        0.362 * sin(i * 2.4),
        1.36 + 0.093 * cos(i),
        0.36 * cos(i * 2.4),
        0.211,
        0.726,
      ).rotation.z = 0.25 * sin(i);
    glow(altar, 0xff5610, 0, 1.64, 0, 3.5);
    bake(altar);
    const guild = add("guild", node());
    for (let s of sides) {
      const sword = node(guild, s * 0.16, 1.52, 0);
      sword.rotation.z = 0.56 * s;
      gem(sword, "#b7dce7", 0, 0.137, 0, 0.178, 1.444);
      box(sword, gold, 0, -0.94, 0, 0.887, 0.158, 0.147);
      cyl(sword, wood, 0, -1.3, 0, 0.081, 0.081, 0.688);
    }
    gem(guild, gold, 0, 1.469, 0.183, 0.716, 0.888);
    gem(guild, "#28527f", 0, 1.51, 0.341, 0.611, 0.731);
    gem(guild, "!#ffffa1", 0, 1.58, 0.812, 0.177, 0.334);
    bake(guild);
    const vault = add("lock", stand());
    gem(vault, light, 0, 1.863, 0, 0.199, 1.244);
    box(vault, gold, 0, 2.643, 0, 1.026, 0.192, 0.212);
    cyl(vault, wood, 0, 3.025, 0, 0.103, 0.106, 0.604);
    gem(vault, gold, 0, 3.346, 0, 0.157, 0.156);
    glow(vault, 0x60d9ff, 0, 1.67, 0, 2.16);
    bake(vault);
    for (let i = 0; i < 4; i++) {
      const villager = person(
        { skin: i, hair: (i + 1) % 4, look: i % 2, scarf: i },
        i % 3,
      );
      root.add(villager);
      villagers.push(villager);
    }
  } else if (id === 0) {
    const meteor = add("meteor", node());
    rock(meteor, "#513968", 0, 0.764, 0, 1.195, 1.25, 0.969, 1);
    for (let i = 0; i < 7; i++)
      gem(
        meteor,
        "!#da5fff",
        sin((tau * i) / 7) * 0.836,
        1.04 + sin(i),
        cos((tau * i) / 7) * 0.931,
        0.154,
        0.661,
      );
    glow(meteor, 0xae44ff, 0, 1.448, 0, 4.63, 0.98);
    bake(meteor);
    const bracelet = add("bracelet", node());
    ring(bracelet, gold, 0, 1.114, 0, 0.442, 0.089);
    gem(bracelet, lightColor(), 0, 1.54, 0, 0.196, 0.257);
    bake(bracelet);
    const shop = add("shop", node());
    box(shop, wood, 0, 0.572, 0, 3.149, 1.104, 1.241);
    for (let s of sides)
      rod(shop, wood, [s * 1.414, 0, 0], [s * 1.414, 2.83, 0], 0.073);
    for (let i = -4; i <= 4; i++)
      box(
        shop,
        i % 2 ? ivory : "#df542e",
        i * 0.396,
        2.81,
        0,
        0.394,
        0.135,
        2.141,
      ).rotation.x = 0.168;
    for (let i = -2; i <= 2; i++)
      gem(shop, "!#9bffdf", i * 0.53, 1.46, 0, 0.162, 0.342);
    bake(shop);
    add("mount", vehicle());
    const forge = add("craft", stand());
    for (let j = 0; j < 4; j++) {
      const a = node(forge, 0.59 * sin(j * half), 1.44, 0.59 * cos(j * half));
      egg(a, "#15408c", 0, 0, 0, 0.31);
      ring(a, light, 0, 0, 0, 0.31, 0.039);
      ring(a, gold, 0, 0, 0, 0.31, 0.039).rotation.x = half;
      gem(a, light, 0, 0, 0.29, 0.136, 0.181);
    }
    glow(forge, 0x65fff1, 0, 1.6, 0, 3);
    bake(forge);
    const door = add("lock", node());
    for (let i = -1; i <= 1; i++) {
      box(door, stone, i * 1.315, 1.577, 0, 1.32, 3.16, 0.78);
      box(door, dark, i * 1.315, 1.851, 0.419, 1.166, 2.24, 0.065);
      gem(
        door,
        ["!#83dfff", "!#ffe363", "!#dd85ff"][i + 1],
        i * 1.315,
        1.89,
        0.514,
        0.292,
        0.491,
      );
    }
    box(door, dark, 0, 3.261, 0, 4.232, 0.31, 1.059);
    box(door, light, 0, 3.264, 0.598, 3.95, 0.084, 0.077);
    bake(door);
  }
  const sealNodes = seals.map(([x, z], i) => {
    let o = node(root, x, 0, z);
    cyl(o, "#564363", 0, 0.321, 0, 0.622, 0.787, 0.642, 8);
    ring(o, gold, 0, 0.627, 0, 0.596, 0.043).rotation.x = half;
    if (i === 0) {
      ring(o, "!#92eaff", 0, 1.46, 0, 0.451, 0.11);
      egg(o, "#424573", 0.179, 1.53, 0.075, 0.426, 0.45, 0.143);
    }
    if (i === 1) {
      egg(o, "!#ffdf41", 0, 1.46, 0, 0.34);
      for (let j = 0; j < 8; j++)
        gem(
          o,
          gold,
          0.52 * cos(j * 0.785),
          1.46 + 0.52 * sin(j * 0.785),
          0,
          0.06,
          0.145,
        ).rotation.z = j * 0.785 + half;
    }
    if (i === 2)
      for (let j = 0; j < 4; j++)
        gem(o, "!#eeaeff", 0, 1.46, 0, 0.103, 0.61).rotation.z = j * 0.785;
    bake(o);
    return o;
  });
  const plinth = add("object", node());
  cyl(plinth, dark, 0, 0.396, 0, 0.526, 0.819, 0.796, 8);
  cyl(plinth, gold, 0, 0.773, 0, 0.619, 0.622, 0.116, 8);
  gem(plinth, "!" + w.color, 0, 1.688, 0, 0.414, 0.711);
  glow(plinth, w.color, 0, 1.488, 0, 2.669);
  bake(plinth);
  const spot = node(root);
  ring(spot, "!#ffe995", 0, 0.084, 0, 1.362, 0.046).rotation.x = half;
  ring(spot, gold, 0, 0.074, 0, 1.566, 0.03).rotation.x = half;
  bake(spot);
  const hoop = node(root);
  for (let i = 0; i < 3; i++)
    ring(
      hoop,
      i === 1 ? "!#fffcb7" : "!#ff9a24",
      0,
      0,
      0,
      1.42 + i * 0.121,
      0.062,
    );
  for (let j = 0; j < 12; j++)
    gem(
      hoop,
      "!#fff2ac",
      1.71 * cos((j * tau) / 12),
      1.71 * sin((j * tau) / 12),
      0,
      0.097,
      0.151,
    );
  bake(hoop);
  const warn = warnings(root);
  function lightColor() {
    return "!" + w.color;
  }
  return {
    root,
    solid: [],
    occluders: [],
    update(t, cam, S) {
      if (root.userData.lab)
        root.userData.lab.visible = cam.z > -17.3 || Math.abs(cam.x) > 5.3;
      if (sky) {
        sky.position.copy(cam);
        sky.position.y += 3;
        sky.visible = !!atlas?.image;
      }
      spin.forEach((x, i) => {
        x.rotation.z = t * 0.19 + i * 0.2;
        x.position.y += 0.004 * sin(t * 2 + i);
      });
      const { p, road: r } = S,
        q = r.q,
        k = r.play,
        target = r.target;
      const returning =
        id === 0 &&
        ((!lab && r.stage >= 6 && r.stage <= 8) || (lab && r.stage >= 8));
      const type = returning ? "gate" : q?.kind || "gate";
      extras.forEach((o, i) => (o.visible = (r.j.collect?.["3.5"] || 0) > i));
      pickups.forEach(({ a, animal, module }, i) => {
        const item = q?.items?.[i],
          begun = r.j.collect?.[q?.version] || 0;
        a.visible = !!item && i >= begun && !returning;
        if (a.visible) {
          a.position.set(item[1], 0, item[2]);
          const creature = ["3.4", "4.3", "4.8"].includes(q.version);
          animal.visible = creature;
          module.rotation.y=t*.7;
          module.visible = !creature;
          animal.userData.animate(t + i);
          a.rotation.y = Math.atan2(p.x - a.position.x, p.z - a.position.z);
        }
      });
      villagers.forEach((v, i) => {
        v.visible = !k;
        const a = t * 0.25 + 1.58 * i;
        v.position.set(
          i % 2 ? 17.5 : -17.5,
          0,
          8.4 * sin(a) + (i > 1 ? 8.5 : -8.5),
        );
        v.rotation.y = cos(a) > 0 ? 0 : Math.PI;
        v.userData.animate(t + i, Math.abs(cos(a)) * 0.52, false, 0);
      });
      chains.forEach((chain, i) => {
        chain.visible = type === "dragon" && i < (k?.hp ?? 3);
        chain.rotation.y = t * 0.4;
      });
      for (let o of Object.values(props)) o.visible = false;
      for (let s of sealNodes) {
        s.visible = k?.type === "lock";
        if (s.visible)
          s.rotation.y = Math.atan2(p.x - s.position.x, p.z - s.position.z);
      }
      mob.forEach((o, i) => {
        o.visible = type === "catch" && !r.j.animals.includes(i);
        if (o.visible) {
          let [x, z] = wild(i, p.time);
          o.position.set(x, 0, z);
          o.rotation.y = Math.atan2(p.x - x, p.z - z);
          o.userData.animate(t + i);
        }
      });
      warn(k?.wind, p);
      spot.visible = !k && type !== "gate" && type !== "collect";
      spot.position.set(target[0], 0, target[1]);
      spot.scale.setScalar(1 + 0.073 * sin(t * 3));
      hoop.visible = r.racing;
      if (r.racing) {
        let [x, z, h] = tracks[id][k.i];
        hoop.position.set(x, (id === 1 ? 2.5 : 1.3) + (h ? 1.49 : 0), z);
        hoop.lookAt(p.x, hoop.position.y, p.z);
        hoop.rotateZ(t * 0.752);
      }
      if (
        (type === "ride" && (id === 4 || (id === 2 && q.version === "3.3"))) ||
        type === "ship"
      ) {
        let choice = Math.max(0, r.j.ship || 0),
          o = props["craftRide" + (choice === 0 ? "" : choice)];
        o.visible = true;
        o.position.set(
          r.racing ? p.x : q.x,
          r.racing ? S.player.y : 0,
          r.racing ? p.z : q.z,
        );
        o.rotation.y = r.racing ? S.player.face : Math.PI;
        o.userData.animate(t);
      } else if (type === "ride" && id < 2) {
        let o = props.mount;
        o.visible = true;
        o.position.set(
          r.racing ? p.x : q.x,
          (id ? 0.469 : 0.012) + (r.racing ? S.player.y : 0),
          r.racing ? p.z : q.z,
        );
        o.rotation.y = r.racing ? S.player.face : Math.PI;
        o.userData.animate(t, id === 1 ? 1 : S.player.speed);
      } else if (type === "boss" || type === "knight" || type==="raid") {
        const o = type==="raid"?raiders[k?.wave||0]:props[type],
          x = k?.x ?? q.x,
          z = k?.z ?? q.z;
        o.visible = id !== 0 || !!k;
        if (id === 0 && !k) {
          plinth.visible = true;
          plinth.position.set(target[0], 0, target[1]);
          plinth.rotation.y = t * 1.3;
        }
        o.position.set(x, id === 1 && type === "boss" ? 0.53 : 0, z);
        o.rotation.y = Math.atan2(p.x - x, p.z - z);
        o.rotation.z = (k?.hit || 0) * 0.556;
        o.rotation.x = k?.death ? (1.18 - k.death) * 1.11 : 0;
        o.scale.setScalar(
          (type === "knight" ? 1.16 : type==="raid"?1.40:id === 1 ? 1.32 : id===6?1.81+(k?.phase||1)*.14:1.81) *
            (k?.death ? k.death / 1.18 : 1),
        );
        o.userData.animate(t, k?.wind?.life < 0.414 ? 1.22 : 0.128);
      } else if (
        type !== "catch" &&
        type !== "collect" &&
        !k?.wind &&
        k?.type !== "lock" &&
        !r.racing
      ) {
        let o = props[type] || plinth;
        o.visible = true;
        o.position.set(target[0], 0, target[1]);
        o.rotation.y = Math.atan2(p.x - target[0], p.z - target[1]);
        if (o === plinth || o === props.bracelet) o.rotation.y = t * 1.841;
        o.userData.animate?.(t, 0, false, 0);
      }
      finalAura.visible=id===6&&!!r.boss&&r.boss.phase>=2;
      if(finalAura.visible){finalAura.position.set(k.x,0,k.z);finalAura.rotation.y=t*.5;auraRings.forEach((a,i)=>a.rotation.z=t*(.35+i*.1));}
      if (id === 1 && !r.racing && type !== "dragon" && type !== "boss") {
        const d = props.dragon;
        d.visible = true;
        let a = t * 0.295;
        d.scale.setScalar(r.j.evolved ? 1.42 : 1);
        d.position.set(11 * sin(a), 6.27 + sin(t), 10 * cos(a) - 6);
        d.rotation.y = a + half;
        d.userData.animate(t);
      }
    },
  };
}
