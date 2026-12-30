import * as T from "../lib/three.module.min.js";
import {
  node,
  mesh,
  box,
  cyl,
  egg,
  ring,
  rod,
  gem,
  rock,
  glow,
  bake,
  sin,
  cos,
  tau,
  shade,
} from "./shapes.js";
const gold = "#fdba44",
  dark = "#1b1c36",
  silver = "#a3bed4",
  light = "!#9cffff",
  white = "#fff4d2",
  side = [-1, 1],
  half = Math.PI / 2;
// Rounded body panels are shared by all traffic cars.
let bodyPanel, roofPanel;
function carPanel(profile, width) {
  const a = new T.Shape();
  profile.forEach(([z, y], i) => (i ? a.lineTo(-z, y) : a.moveTo(-z, y)));
  a.closePath();
  const g = new T.ExtrudeGeometry(a, {
    depth: width - 0.14,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.075,
    bevelSegments: 2,
    steps: 1,
    curveSegments: 5,
  });
  g.translate(0, 0, -(width - 0.14) / 2);
  g.rotateY(Math.PI / 2);
  g.userData.shared = true;
  return g;
}
export function vehicle(car = false, turquoise = false, paintIndex = -1) {
  const o = node(),
    body = node(o),
    wheels = [],
    paint =
      paintIndex >= 0
        ? ["#dc4e51", "#24b9ad", "#356ab2", "#d9b156"][paintIndex % 4]
        : turquoise
          ? "#12cfc3"
          : car
            ? "#ed4349"
            : "#2c73e6",
    w = car ? 0.91 : 0.28;
  const tire = (x, z) => {
    let a = node(o, x, 0.343, z);
    wheels.push(a);
    cyl(a, dark, 0, 0, 0, 0.34, 0.34, 0.208, 18).rotation.z = half;
    cyl(a, silver, 0, 0, 0, 0.223, 0.223, 0.22, 16).rotation.z = half;
    cyl(a, dark, 0, 0, 0, 0.159, 0.159, 0.234, 16).rotation.z = half;
    for (let i = 0; i < 3; i++)
      box(a, gold, 0, 0, 0, 0.25, 0.036, 0.31).rotation.x = i * 1.0472;
    bake(a);
  };
  if (car) {
    box(body, dark, 0, 0.41, 0, 1.75, 0.255, 3.16);
    bodyPanel ??= carPanel(
      [
        [-1.58, 0.48],
        [-1.52, 0.83],
        [-1.25, 0.94],
        [-0.86, 0.99],
        [0.6, 0.99],
        [1.27, 0.81],
        [1.55, 0.71],
        [1.57, 0.49],
      ],
      1.69,
    );
    mesh(body, bodyPanel, paint, 0, 0, 0);
    egg(body, paint, 0, 0.78, 0.99, 0.79, 0.115, 0.58);
    box(body, "#284964", 0, 0.891, -0.12, 1.443, 0.12, 1.614);
    box(body, dark, 0, 1.02, 0.691, 1.49, 0.394, 0.09).rotation.x = -0.38;
    box(body, "#2a4356", 0, 1.03, 0.659, 1.42, 0.095, 0.075).rotation.x = -0.38;
    for (let s of side) {
      tire(s * 0.889, 1.041);
      tire(s * 0.889, -1.021);
      box(body, paint, s * 0.841, 0.975, -0.175, 0.093, 0.258, 1.397);
      box(body, "#e6edef", s * 0.69, 0.741, 1.46, 0.21, 0.055, 0.11);
      box(body, white, s * 0.58, 0.86, -1.48, 0.32, 0.043, 0.09);
      box(body, dark, s * 0.9, 1.096, 0.535, 0.29, 0.122, 0.188);
      box(body, "!#ffed8c", s * 0.605, 0.717, 1.569, 0.391, 0.148, 0.065);
      box(body, "!#ff6032", s * 0.68, 0.668, -1.573, 0.246, 0.175, 0.046);
    }
    box(body, dark, 0, 0.621, 1.58, 0.66, 0.228, 0.056);
    box(body, white, 0, 0.642, -1.586, 0.497, 0.179, 0.043);
    box(body, dark, 0, 0.992, -1.356, 1.804, 0.054, 0.262);
    for (let s of side)
      box(body, dark, 0.604 * s, 0.922, -1.35, 0.097, 0.24, 0.084);
    // A taller, glazed touring car: actual seats, window frames, roof and steering wheel.
    const glass = new T.MeshPhongMaterial({
      color: 0x86d9f5,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      shininess: 105,
    });
    roofPanel ??= carPanel(
      [
        [-1.02, 1.66],
        [-0.85, 1.77],
        [-0.43, 1.82],
        [0.04, 1.81],
        [0.4, 1.68],
        [0.3, 1.6],
        [-0.88, 1.6],
      ],
      1.43,
    );
    mesh(body, roofPanel, paint, 0, 0, 0);
    box(body, "#536681", 0, 1.65, -0.23, 1.36, 0.06, 1.53);
    for (let s of side) {
      for (let z of [-1.06, 0.63])
        rod(
          body,
          paint,
          [s * 0.78, 1.02, z],
          [s * 0.67, 1.68, z * 0.64 - 0.17],
          0.053,
        );
      rod(body, paint, [s * 0.76, 1.0, -0.28], [s * 0.69, 1.7, -0.28], 0.049);
      box(body, glass, s * 0.727, 1.385, -0.3, 0.027, 0.54, 1.47);
      box(body, "#ece3d1", s * 0.7, 1.04, -0.1, 0.063, 0.067, 1.02);
      box(body, "#372e3d", s * 0.38, 1.16, -0.63, 0.61, 0.58, 0.22);
      box(body, "#372e3d", s * 0.38, 0.804, -0.39, 0.61, 0.15, 0.63);
      box(body, "#e7e9dd", s * 0.76, 0.87, 0.31, 0.027, 0.054, 0.28);
      box(body, "#27374b", s * 0.86, 0.61, 0, 0.035, 0.06, 1.65);
      box(body, "#3a4654", s * 0.88, 0.84, -0.32, 0.034, 0.075, 0.13);
      box(body, "#3a4654", s * 0.88, 0.84, 0.35, 0.034, 0.075, 0.13);
    }
    const windshield = box(body, glass, 0, 1.38, 0.47, 1.43, 0.61, 0.035);
    windshield.rotation.x = -0.2;
    box(body, glass, 0, 1.39, -0.95, 1.42, 0.55, 0.035).rotation.x = 0.13;
    ring(body, "#242b40", -0.38, 1.13, 0.48, 0.21, 0.036).rotation.x = -0.3;
    box(body, "#bcc8d6", 0, 0.49, 1.58, 1.59, 0.13, 0.08);
    for (let s of side) {
      box(body, "#232d42", s * 0.62, 0.57, 1.603, 0.37, 0.21, 0.075);
      box(body, "!#ffd8a0", s * 0.62, 0.78, 1.61, 0.38, 0.12, 0.04);
    }
    o.scale.set(1.2, 1.3, 1.3);
  } else {
    tire(0, -0.704);
    tire(0, 0.736);
    box(body, dark, 0, 0.449, 0, 0.39, 0.321, 0.718);
    egg(body, paint, 0, 0.694, 0.242, 0.306, 0.274, 0.381);
    box(body, paint, 0, 0.644, -0.475, 0.415, 0.214, 0.757);
    box(body, dark, 0, 0.79, -0.39, 0.394, 0.135, 0.67);
    for (let s of side) {
      rod(
        body,
        silver,
        [0.139 * s, 0.36, 0.73],
        [0.139 * s, 1.172, 0.392],
        0.041,
      );
      rod(
        body,
        dark,
        [0.139 * s, 0.34, -0.73],
        [0.139 * s, 0.52, -0.052],
        0.046,
      );
      rod(
        body,
        silver,
        [0.24 * s, 0.35, -0.117],
        [0.24 * s, 0.6, -0.993],
        0.079,
      );
      rod(body, dark, [0.37 * s, 1.13, 0.313], [0.51 * s, 1.13, 0.3], 0.064);
    }
    rod(body, silver, [-0.486, 1.13, 0.321], [0.486, 1.13, 0.321], 0.043);
    box(body, paint, 0, 0.944, 0.55, 0.429, 0.328, 0.25).rotation.x = -0.36;
    egg(body, "!#ffee7d", 0, 0.974, 0.686, 0.156, 0.119, 0.068);
    box(body, "!#ff561f", 0, 0.683, -0.876, 0.246, 0.11, 0.056);
  }
  if (!car) o.scale.setScalar(1.09);
  bake(body);
  shade(o, w + 0.17, car ? 1.69 : 1);
  o.userData.animate = (t, speed) => {
    for (let a of wheels) a.rotation.x = t * speed * 19;
    body.position.y = 0.018 * sin(t * 19) * speed;
  };
  return o;
}
export function gateway(color = "#c279ff") {
  const a = node(),
    fixed = node(a),
    r = node(a, 0, 2, 0);
  for (let s of side) {
    box(fixed, dark, s * 1.83, 0.83, 0, 0.57, 1.65, 0.677);
    box(fixed, gold, s * 1.83, 1.61, 0, 0.71, 0.139, 0.763);
    gem(fixed, "!" + color, s * 1.82, 0.88, 0.366, 0.184, 0.422);
  }
  ring(fixed, "#43416b", 0, 2, 0, 1.79, 0.239);
  ring(fixed, gold, 0, 2, 0.161, 1.905, 0.043);
  for (let i = 0; i < 14; i++) {
    let a = (tau * i) / 14;
    gem(
      r,
      "!" + color,
      1.74 * cos(a),
      1.74 * sin(a),
      0.207,
      0.084,
      0.167,
    ).rotation.z = a - half;
  }
  for (let d of [1.43, 1.54]) ring(r, "!" + color, 0, 0, 0.077, d, 0.042);
  for (let i = 0; i < 34; i++) {
    let a = i * 0.34,
      d = 0.039 * i;
    gem(
      r,
      i % 4 ? light : "!#fff5ff",
      d * cos(a),
      d * sin(a),
      0,
      0.039,
      0.146,
    ).rotation.z = a;
  }
  cyl(fixed, "!#53298f", 0, 2, 0, 1.57, 1.57, 0.028, 48).rotation.x = half;
  glow(fixed, color, 0, 2, 0.16, 5, 1);
  bake(fixed);
  bake(r);
  a.userData.animate = (t) => {
    r.rotation.z = -t * 1.4;
    r.scale.setScalar(1 + 0.016 * sin(t * 4));
  };
  return a;
}
export function mascot(a) {
  const o = node(),
    m = node(o, 0, 0.46, 0),
    c = a.color;
  egg(m, c, 0, -0.05, 0, 0.34, 0.326, 0.307);
  egg(m, white, 0, -0.06, 0.18, 0.241, 0.257, 0.17);
  egg(m, c, 0, 0.244, 0.038, 0.418, 0.351, 0.356);
  for (let s of side) {
    if (a.species === "liebre")
      egg(m, c, 0.177 * s, 0.724, 0, 0.128, 0.399, 0.119).rotation.z =
        -0.221 * s;
    if (a.species === "ciervo") {
      rod(m, gold, [0.199 * s, 0.5, 0], [0.292 * s, 0.91, 0], 0.069, 0.021);
      rod(
        m,
        gold,
        [0.23 * s, 0.649, 0],
        [0.412 * s, 0.782, 0.018],
        0.05,
        0.017,
      );
    }
    if (["zorro", "búho"].includes(a.species))
      rod(
        m,
        c,
        [0.23 * s, 0.448, 0.03],
        [0.361 * s, 0.746, 0.03],
        0.174,
        0.003,
      );
    if (a.species === "nube") egg(m, white, 0.305 * s, 0.386, 0, 0.183);
    egg(
      m,
      a.species === "búho" ? gold : white,
      s * 0.169,
      0.26,
      0.32,
      0.123,
      0.134,
      0.066,
    );
    egg(m, dark, s * 0.169, 0.253, 0.357, 0.077, 0.093, 0.062);
    egg(m, light, s * 0.157, 0.293, 0.417, 0.025);
    egg(m, c, 0.144 * s, -0.301, 0.135, 0.119, 0.104, 0.181);
    egg(m, c, 0.326 * s, 0, 0.042, 0.119, 0.168, 0.144);
  }
  gem(m, a.species === "búho" ? gold : dark, 0, 0.172, 0.406, 0.054, 0.065);
  bake(m);
  shade(o, 0.37, 0.38);
  o.userData.animate = (t) => {
    m.position.y = 0.425 + Math.max(0, sin(t * 3)) * 0.139;
    m.rotation.z = 0.106 * sin(t * 3);
  };
  return o;
}
export function dragon(fire = false) {
  const o = node(),
    b = node(o, 0, 1.15, 0),
    mid = node(b),
    head = node(b, 0, 0.584, 0.907),
    tail = node(b, 0, 0, -0.787);
  const c = fire ? "#982b39" : "#d83235",
    belly = fire ? "#ff9233" : "#ffcb62",
    wings = [];
  egg(mid, c, 0, 0.034, -0.043, 0.544, 0.49, 1.08);
  egg(mid, belly, 0, -0.173, 0.286, 0.489, 0.392, 0.712);
  rod(mid, c, [0, 0.04, 0.534], [0, 0.806, 1.07], 0.431, 0.294);
  egg(head, c, 0, 0.232, 0.122, 0.496, 0.498, 0.495);
  egg(head, c, 0, 0.069, 0.517, 0.434, 0.236, 0.433);
  egg(head, belly, 0, -0.083, 0.493, 0.419, 0.133, 0.407);
  for (let s of side) {
    rod(
      head,
      gold,
      [s * 0.238, 0.517, 0],
      [s * 0.421, 1.011, -0.402],
      0.127,
      0.018,
    );
    rod(
      head,
      c,
      [s * 0.314, 0.34, 0],
      [s * 0.746, 0.412, -0.222],
      0.148,
      0.007,
    );
    egg(head, white, s * 0.313, 0.322, 0.44, 0.146, 0.192, 0.078);
    egg(head, dark, s * 0.317, 0.318, 0.479, 0.086, 0.14, 0.075);
    egg(head, light, s * 0.307, 0.391, 0.552, 0.03);
    egg(head, dark, s * 0.164, 0.144, 0.88, 0.042, 0.033, 0.041);
    rod(
      head,
      white,
      [s * 0.304, 0.024, 0.724],
      [s * 0.313, -0.093, 0.731],
      0.056,
      0.004,
    );
    for (let z of [-0.561, 0.48]) {
      egg(mid, c, s * 0.351, -0.239, z, 0.244, 0.326, 0.246);
      rod(
        mid,
        c,
        [s * 0.375, -0.213, z],
        [s * 0.397, -0.627, z + 0.129],
        0.151,
        0.112,
      );
      egg(mid, belly, s * 0.407, -0.577, z + 0.217, 0.168, 0.101, 0.249);
    }
    const w = node(b, 0.365 * s, 0.157, 0.18);
    wings.push(w);
    const v = [
      [0, 0, 0],
      [0.858 * s, 0.669, 0.1],
      [1.723 * s, 0.656, 0.21],
      [2.307 * s, 0.238, 0.12],
      [1.79 * s, 0.13, -0.458],
      [1.762 * s, 0.018, -0.991],
      [0.971 * s, -0.018, -0.911],
      [0.744 * s, -0.139, -1.352],
      [0, 0.029, -0.801],
    ];
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(v.flat(), 3));
    geom.setIndex([
      0, 1, 6, 0, 6, 8, 1, 2, 4, 2, 3, 4, 1, 4, 5, 1, 5, 6, 6, 7, 8,
    ]);
    geom.computeVertexNormals();
    const m = mesh(
      w,
      geom,
      new T.MeshLambertMaterial({
        color: fire ? "#ff7116" : "#ffbd3d",
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.98,
      }),
      0,
      0,
      0,
    );
    for (let [i, j] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 5],
      [1, 7],
      [2, 4],
      [7, 8],
    ])
      rod(w, c, v[i], v[j], 0.067, 0.026);
    bake(w);
  }
  for (let i = 0; i < 5; i++)
    rod(
      tail,
      c,
      [0, i * i * 0.036, -i * 0.288],
      [0, (i + 1) ** 2 * 0.036, -(i + 1) * 0.288],
      0.306 - i * 0.052,
      0.256 - i * 0.052,
    );
  gem(tail, "!#ffc339", 0, 1.033, -1.47, 0.172, 0.413);
  glow(tail, 0xff5800, 0, 1, -1.47, 1.36, 0.99);
  bake(mid);
  bake(head);
  bake(tail);
  o.userData.animate = (t, beat = 1) => {
    head.rotation.x = 0.13 * sin(t * 3);
    tail.rotation.y = 0.323 * cos(t * 2.22);
    b.position.y = 1.16 + 0.105 * sin(5 * t);
    wings.forEach(
      (a, i) =>
        (a.rotation.z = (i ? 1 : -1) * (0.54 * sin(5 * t) * beat - 0.106)),
    );
  };
  return o;
}

export function guardian(id) {
  const o = node(),
    b = node(o),
    m = node(b),
    arms = [],
    hue = [
      "!#5fffff",
      "!#ffa840",
      "!#fa67fe",
      "!#87faff",
      "!#4efdfb",
      "!#ff6b04",
      "!#e86eff",
    ][id];
  if (id === 1) {
    const d = dragon(true);
    o.add(d);
    o.userData.animate = (t) => d.userData.animate(t, 0.87);
    return o;
  }
  if (id === 0 || id === 5) {
    const lava = id === 5,
      c = lava ? "#3e3042" : "#346099",
      edge = lava ? "#8a413f" : silver;
    rock(m, c, 0, 1.037, 0, 0.776, 0.796, 0.499, 1);
    box(m, edge, 0, 1.819, 0, 0.997, 0.62, 0.82);
    box(m, dark, 0, 1.804, 0.426, 0.929, 0.26, 0.095);
    for (let s of side) {
      box(m, hue, 0.21 * s, 1.802, 0.486, 0.261, 0.083, 0.044).rotation.z =
        s * 0.163;
      rod(
        m,
        gold,
        [0.381 * s, 2.033, 0],
        [0.632 * s, 2.536, -0.227],
        0.129,
        0.007,
      );
      cyl(m, c, 0.333 * s, 0.356, 0, 0.219, 0.236, 0.692, 8);
      box(m, edge, 0.34 * s, 0.16, 0.127, 0.498, 0.297, 0.742);
      let a = node(b, 0.741 * s, 1.304, 0);
      arms.push(a);
      rock(a, edge, 0, 0, 0, 0.349, 0.401, 0.434, 1);
      cyl(a, c, 0, -0.403, 0, 0.19, 0.21, 0.811);
      for (let j = 0; j < 3; j++)
        cyl(a, hue, 0, -0.301 - 0.14 * j, 0, 0.237, 0.237, 0.041);
      rock(a, c, 0, -0.856, 0.068, 0.399, 0.445, 0.449, 1);
      for (let k = -1; k <= 1; k++)
        box(a, edge, k * 0.155, -0.875, 0.426, 0.128, 0.289, 0.142);
      if (lava)
        for (let j = 0; j < 3; j++)
          gem(a, hue, j * 0.094 * s, 0.238, 0, 0.142, 0.486 - j * 0.04);
      bake(a);
    }
    ring(m, gold, 0, 1.174, 0.438, 0.313, 0.077);
    gem(m, hue, 0, 1.174, 0.467, 0.196, 0.288);
  } else if (id === 2) {
    egg(m, "#5b52a9", 0, 1.316, 0, 1.471, 0.366, 1.47);
    egg(m, silver, 0, 1.49, 0, 0.886, 0.652, 0.886);
    ring(m, hue, 0, 1.307, 0, 1.457, 0.06).rotation.x = half;
    for (let i = 0; i < 12; i++)
      gem(
        m,
        light,
        1.11 * sin((i * tau) / 12),
        1.081,
        1.11 * cos((i * tau) / 12),
        0.1,
        0.11,
      );
    for (let j = 0; j < 3; j++) {
      let a = node(b);
      arms.push(a);
      gem(a, "#4b389a", 1.863, 1.348, 0, 0.264, 0.508);
      ring(a, hue, 1.863, 1.348, 0, 0.312, 0.05).rotation.x = half;
      bake(a);
    }
    egg(m, dark, 0, 1.769, 0.65, 0.431, 0.324, 0.221);
    egg(m, hue, 0, 1.78, 0.862, 0.139);
  } else if (id === 3) {
    egg(m, "#c4e2f9", 0, 0.852, 0, 0.614, 0.714, 1.164);
    rock(m, white, 0, 1.35, 0.892, 0.716, 0.716, 0.66, 1);
    egg(m, white, 0, 1.163, 1.402, 0.398, 0.236, 0.441);
    egg(m, dark, 0, 1.29, 1.716, 0.139);
    for (let s of side) {
      rod(
        m,
        "#c3e9ff",
        [0.361 * s, 1.583, 0.866],
        [0.541 * s, 2.33, 0.542],
        0.264,
        0.012,
      );
      box(
        m,
        "#055aa0",
        0.282 * s,
        1.482,
        1.458,
        0.301,
        0.115,
        0.033,
      ).rotation.z = 0.24 * s;
      for (let z of [-0.597, 0.603]) {
        cyl(m, white, s * 0.38, 0.398, z, 0.185, 0.114, 0.74);
        egg(m, "#8cc1f5", s * 0.38, 0.12, z + 0.103, 0.21, 0.151, 0.291);
      }
      for (let i = 0; i < 5; i++)
        rod(
          m,
          i % 2 ? hue : "#0582ff",
          [0, 1.16, 0.46 - i * 0.28],
          [0.42 * s, 2.143 - i * 0.091, 0.035 - i * 0.331],
          0.217,
          0.009,
          5,
        );
    }
  } else if (id === 4) {
    for (let i = 0; i < 16; i++) {
      const u = i / 15;
      let a = node(b, 0, 0.24 + u * 1.68, -1.044 + u * 1.451);
      arms.push(a);
      egg(a, "#138ea5", 0, 0, 0, 0.304, 0.354, 0.355);
      gem(a, hue, 0, 0.363, -0.109, 0.122, 0.281);
      bake(a);
    }
    egg(m, "#1985a7", 0, 1.941, 0.62, 0.681, 0.559, 0.703);
    egg(m, white, 0, 1.814, 1.125, 0.491, 0.27, 0.457);
    for (let s of side) {
      egg(m, dark, 0.322 * s, 2.061, 1.177, 0.149);
      egg(m, hue, 0.322 * s, 2.061, 1.303, 0.076);
      for (let i = 0; i < 5; i++)
        rod(
          m,
          "#75e5ff",
          [0.381 * s, 1.967, 0.587],
          [(0.79 + i * 0.158) * s, 2.988 - 0.244 * i, -0.162],
          0.179,
          0.012,
        );
    }
  } else {
    cyl(m, "#291844", 0, 1.013, 0, 0.3, 0.808, 1.92, 7);
    cyl(m, "#593590", 0, 1.294, 0, 0.595, 0.43, 0.824, 8);
    rock(m, dark, 0, 1.942, 0, 0.496, 0.563, 0.484, 1);
    for (let s of side) {
      box(m, hue, 0.181 * s, 1.974, 0.429, 0.225, 0.071, 0.057).rotation.z =
        0.296 * s;
      for (let i = 0; i < 6; i++) {
        let a = node(b, s * 0.348, 1.57, -0.269);
        arms.push(a);
        rod(
          a,
          i % 2 ? "#7336ad" : "#452165",
          [0, 0, 0],
          [s * (1.211 + 0.143 * i), 1.35 - 0.538 * i, -0.431],
          0.267,
          0.001,
          5,
        );
        gem(
          a,
          hue,
          s * (1.209 + 0.14 * i),
          1.35 - 0.538 * i,
          -0.43,
          0.071,
          0.131,
        );
        bake(a);
      }
      rod(
        m,
        gold,
        [s * 0.258, 2.212, 0],
        [s * 0.473, 2.934, -0.241],
        0.137,
        0.004,
      );
    }
    gem(m, hue, 0, 2.486, 0.296, 0.127, 0.281);
    gem(m, hue, 0, 1.315, 0.565, 0.169, 0.244);
    ring(m, hue, 0, 1.843, -0.64, 0.989, 0.025);
  }
  glow(m, hue.slice(1), 0, 1.32, 0.2, 2.85, 0.44);
  bake(m);
  shade(o, 0.877, 0.657);
  o.userData.animate = (t, power) => {
    m.position.y = 0.068 * sin(t * 2.94);
    m.rotation.x = power * 0.112;
    arms.forEach((a, i) => {
      if (id === 2) a.rotation.y = t * 1.57 + i * 2.094;
      else if (id === 4)
        a.position.x = 0.344 * sin(3 * t + i * 0.313) * (1 - i / 16);
      else if (id === 6) a.rotation.z = 0.148 * sin(t * 3 + i * 0.48);
      else a.rotation.x = -0.372 - 0.362 * sin(t * 3 + i * 3) - power * 0.94;
    });
  };
  return o;
}
