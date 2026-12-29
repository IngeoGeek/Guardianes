import { node, box, cyl, egg, ring, rod, gem, rock, bake, sin, cos, tau, shade } from './shapes.js';
import { hair, colors } from './data.js';
const leather = '#613a2e',
  gold = '#f7b951',
  steel = '#b5c5e7',
  boot = '#302439',
  navy = '#263264',
  dark = '#181324',
  white = '!#fffff8',
  cyan = '!#5efaff';
function eyes(h, spacing, front, y, r, eye) {
  for (const s of [-1, 1]) {
    const a = node(h, s * spacing, y, front);
    a.rotation.y = s * 0.28;
    egg(a, dark, 0, 0.009, 0, r * 1.01, r * 1.26, r * 0.37);
    egg(a, white, 0, 0, 0.006, r, r * 1.07, r * 0.38);
    egg(a, eye, -s * 0.009, 0, r * 0.27, r * 0.72, r, r * 0.34);
    egg(a, dark, 0, 0.01, r * 0.48, r * 0.54, r * 0.79, r * 0.22);
    egg(a, white, -0.018, 0.035, r * 0.68, r * 0.24);
    egg(a, white, 0.024, -0.029, r * 0.65, r * 0.1);
  }
}
export function person(a, job = -1) {
  const root = node(),
    body = node(root, 0, 0.65, 0),
    torso = node(body),
    arms = [],
    legs = [];
  const skin = ['#f5ae78', '#b86f4f', '#ffd1a2', '#8e4d39'][a.skin || 0];
  const hairC = job === 0 ? '#622070' : job === 1 ? '#48222a' : job === 2 ? '#391c29' : hair[a.hair];
  const tunic = ['#197d8c', '#be6e32', '#297647'][job] || navy;
  const scarfC = job < 0 ? colors[a.scarf] : ['#edbb51', '#743c29', '#85b749'][job];
  const head = node(body, 0, 0.823, 0);
  // Layered tunic and light travel armour.
  cyl(torso, tunic, 0, 0.25, 0, 0.261, 0.197, 0.49, 16).scale.z *= 0.78;
  cyl(torso, tunic, 0, 0.006, 0, 0.2, 0.298, 0.22).scale.z *= 0.81;
  cyl(torso, steel, 0, -0.094, 0, 0.295, 0.307, 0.038).scale.z *= 0.82;
  cyl(torso, leather, 0, 0.079, 0, 0.25, 0.25, 0.085).scale.z *= 0.79;
  box(torso, gold, 0, 0.08, 0.203, 0.107, 0.079, 0.036);
  box(torso, leather, 0, 0.08, 0.224, 0.06, 0.042, 0.016);
  egg(torso, scarfC, 0, 0.51, 0, 0.305, 0.105, 0.251);
  egg(torso, scarfC, 0, 0.574, 0, 0.293, 0.085, 0.239).rotation.z = 0.1;
  gem(torso, gold, 0, 0.39, 0.21, 0.066, 0.093);
  gem(torso, cyan, 0, 0.39, 0.239, 0.045, 0.066);
  for (const s of [-1, 1]) {
    box(torso, leather, s * 0.167, 0.305, 0.148, 0.054, 0.36, 0.056).rotation.z = -s * 0.18;
    box(torso, gold, s * 0.174, 0.325, 0.18, 0.066, 0.036, 0.019);
    const l = node(body, s * 0.129, 0, 0);
    legs.push(l);
    cyl(l, '#28223b', 0, -0.186, 0, 0.131, 0.092, 0.39);
    egg(l, '#343146', 0, -0.358, 0, 0.109, 0.095, 0.116);
    cyl(l, leather, 0, -0.461, 0, 0.101, 0.106, 0.228);
    cyl(l, '#a55c36', 0, -0.408, 0, 0.115, 0.113, 0.05);
    box(l, gold, 0, -0.414, 0.101, 0.045, 0.043, 0.02);
    egg(l, boot, 0, -0.55, 0.048, 0.128, 0.1, 0.168);
    box(l, '#241b26', 0, -0.624, 0.055, 0.236, 0.047, 0.282);
    const arm = node(body, s * 0.28, 0.401, 0);
    arms.push(arm);
    arm.rotation.z = s * 0.13;
    egg(arm, tunic, 0, -0.05, 0, 0.12, 0.148, 0.137);
    cyl(arm, skin, 0, -0.235, 0, 0.077, 0.066, 0.306);
    egg(arm, job === 1 ? '#eed6ab' : steel, s * 0.028, 0.012, 0, 0.121, 0.092, 0.137);
    cyl(arm, gold, 0, -0.121, 0, 0.117, 0.116, 0.026);
    cyl(arm, boot, 0, -0.36, 0, 0.094, 0.075, 0.2);
    cyl(arm, '#9a603b', 0, -0.286, 0, 0.099, 0.092, 0.04);
    cyl(arm, gold, 0, -0.446, 0, 0.083, 0.089, 0.024);
    egg(arm, skin, 0, -0.503, 0.015, 0.077, 0.09, 0.084);
    egg(arm, skin, -s * 0.036, -0.49, 0.084, 0.04);
    if (s === 1) gem(arm, cyan, 0.076, -0.347, 0, 0.042, 0.057);
    bake(l);
    bake(arm);
  }
  // Straps, flap, buckles and glowing rhombus on the backpack.
  if (job < 0) {
    box(torso, '#3b2330', 0, 0.28, -0.255, 0.439, 0.497, 0.235);
    box(torso, '#85462b', 0, 0.277, -0.291, 0.402, 0.444, 0.193);
    box(torso, leather, 0, 0.436, -0.386, 0.441, 0.139, 0.045);
    for (let s of [-1, 1]) {
      box(torso, '#49272a', s * 0.156, 0.28, -0.391, 0.044, 0.43, 0.016);
      box(torso, gold, s * 0.156, 0.367, -0.411, 0.055, 0.047, 0.02);
    }
    for (let [size, color, z] of [
      [0.183, '!#11c7ff', -0.402],
      [0.137, '#134687', -0.414],
      [0.076, cyan, -0.43],
    ])
      box(torso, color, 0, 0.238, z, size, size, 0.015).rotation.z = Math.PI * 0.25;
  }
  bake(torso);
  const scarf = node(body, -0.21, 0.53, -0.153);
  for (let i = 0; i < 4; i++) {
    let o = box(scarf, scarfC, -0.135 * i, -0.035 * i, -0.12 * i, 0.23, 0.154 - 0.014 * i, 0.05);
    o.rotation.y = -0.67;
    o.rotation.z = 0.22 - 0.14 * i;
  }
  bake(scarf);
  // A chibi face, sculpted bangs and swept tufts, readable at chase-camera distance.
  egg(head, skin, 0, 0, 0, 0.376, 0.379, 0.35);
  egg(head, skin, 0, -0.089, 0.025, 0.337, 0.282, 0.332);
  for (let s of [-1, 1]) {
    egg(head, skin, s * 0.354, -0.044, 0, 0.071, 0.098, 0.061);
    egg(head, '#ea896e', s * 0.225, -0.148, 0.273, 0.05, 0.021, 0.008).rotation.y = s * 0.71;
    egg(head, hairC, s * 0.142, 0.052, 0.319, 0.085, 0.018, 0.023).rotation.z = s * 0.08;
  }
  eyes(head, 0.14, 0.323, -0.054, 0.077, job === 0 ? '#167d8d' : '#773833');
  egg(head, '#75343a', 0, -0.207, 0.331, 0.049, 0.018, 0.012);
  egg(head, skin, 0, -0.117, 0.356, 0.027, 0.02, 0.027);
  egg(head, hairC, 0, 0.14, -0.06, 0.435, 0.393, 0.41);
  for (const s of [-1, 1]) {
    egg(head, hairC, s * 0.336, 0.1, 0.162, 0.094, 0.219, 0.105).rotation.z = s * 0.12;
    if (job === 0 || a.look === 1) {
      egg(head, hairC, s * 0.329, -0.041, -0.095, 0.138, 0.364, 0.248);
      egg(head, gold, s * 0.361, -0.235, 0.194, 0.028);
    }
  }
  for (let i = 0; i < 8; i++) {
    const t = (i * tau) / 8,
      b = cos(t),
      f = sin(t);
    if (b > 0.69) continue;
    for (let j = 0; j < 2; j++) {
      const x = f * (0.268 - j * 0.06),
        z = b * (0.277 - j * 0.066);
      const end = [
        f * (0.397 + j * 0.036) - 0.114,
        j * 0.25 - 0.147 + 0.046 * sin(i * 31),
        b * 0.484 - 0.075,
      ];
      rod(head, hairC, [x, 0.16 + j * 0.16, z], end, 0.159, 0.009, 9);
    }
  }
  for (let i = 0; i < 5; i++) {
    let x = (i - 2) * 0.128;
    rod(
      head,
      hairC,
      [x + 0.057, 0.294, 0.215 - Math.abs(x) * 0.232],
      [x - 0.11, 0.039 + 0.058 * cos(i * 2.5), 0.409 - Math.abs(x) * 0.271],
      0.127,
      0.007,
      10
    );
  }
  if (job === -1) {
    for (let j = -1; j < 2; j++)
      rod(
        head,
        hairC,
        [0.031, 0.371, j * 0.159],
        [-0.352 - j * 0.068, 0.583 - j * 0.042, j * 0.182 - 0.132],
        0.146,
        0
      );
    if (a.look === 2)
      for (let s of [-1, 1]) {
        egg(head, '#151a32', 0.414 * s, 0.003, 0, 0.078, 0.169, 0.137);
        egg(head, cyan, 0.474 * s, 0, 0, 0.026, 0.098, 0.083);
      }
  }
  if (job === 0) {
    for (let s of [-1, 1]) {
      egg(head, gold, s * 0.155, 0.294, 0.314, 0.144, 0.13, 0.07);
      egg(head, '#4f74be', s * 0.155, 0.294, 0.351, 0.116, 0.094, 0.058);
      egg(head, white, s * 0.155 - 0.036, 0.333, 0.395, 0.021);
    }
  }
  if (job === 1) {
    egg(head, hairC, 0, -0.248, 0.121, 0.345, 0.239, 0.297);
    egg(head, hairC, 0, -0.16, 0.357, 0.174, 0.051, 0.055);
    egg(head, '#db5c19', 0, 0.359, -0.03, 0.48, 0.267, 0.45);
    cyl(head, '#f78625', 0, 0.265, -0.024, 0.472, 0.487, 0.107);
    root.scale.set(1.19, 1.07, 1.18);
  }
  if (job === 2) {
    egg(head, '#277346', 0, 0.342, 0, 0.481, 0.226, 0.435);
    egg(head, '#35885b', 0, 0.203, 0.161, 0.5, 0.065, 0.443);
    egg(head, gold, -0.317, 0.467, 0.101, 0.051, 0.208, 0.055).rotation.z = 0.57;
  }
  bake(head);
  shade(root, 0.41, 0.34);
  root.userData.animate = (t, speed, jump, attack, mounted = false) => {
    const f = sin(t * 11) * Math.min(speed, 1);
    body.position.y = 0.65 + Math.abs(f) * 0.052 + 0.013 * sin(t * 3.4);
    body.rotation.x = mounted ? 0.18 : speed * 0.103;
    head.rotation.x = 0.034 * sin(t * 2.3);
    head.rotation.y = 0.077 * sin(t * 1.7);
    for (let i = 0; i < 2; i++) {
      legs[i].rotation.x = mounted ? -1.29 : (jump ? 0.49 : f * 0.76) * (i ? -1 : 1);
      arms[i].rotation.x = mounted
        ? -1.24
        : i && attack > 0
          ? -1.45
          : (jump ? -0.77 : f * 0.78) * (i ? 1 : -1);
      arms[i].rotation.z = (i ? 1 : -1) * (0.125 + (jump ? 1 : 0));
    }
    scarf.rotation.y = sin(t * 5) * 0.12 - 0.23 * speed;
    scarf.rotation.z = 0.09 + sin(t * 6) * 0.107 - 0.23 * speed;
  };
  return root;
}
export function dog() {
  const root = node(),
    body = node(root, 0, 0.36, 0),
    head = node(body, 0, 0.25, 0.331),
    legs = [],
    tail = node(body, 0, 0.09, -0.352),
    c = '#b85721',
    w = '#fff2db';
  const back = node(body);
  egg(back, w, 0, 0, 0, 0.193, 0.216, 0.414);
  egg(back, c, 0.055, 0.07, -0.174, 0.168, 0.164, 0.229);
  egg(back, c, -0.123, 0.075, 0.048, 0.087, 0.139, 0.141);
  egg(back, '#e82531', 0, 0.144, 0.245, 0.216, 0.119, 0.168);
  gem(back, gold, 0, 0.096, 0.409, 0.042, 0.059);
  bake(back);
  egg(head, c, 0, 0, 0, 0.255, 0.241, 0.237);
  egg(head, w, 0, 0.035, 0.168, 0.069, 0.203, 0.073);
  for (let s of [-1, 1]) {
    egg(head, '#763417', s * 0.226, 0.03, 0.025, 0.094, 0.198, 0.119).rotation.z = s * 0.36;
    egg(head, w, s * 0.057, -0.079, 0.213, 0.102, 0.087, 0.102);
  }
  eyes(head, 0.1, 0.215, 0.002, 0.047, leather);
  egg(head, dark, 0, -0.039, 0.304, 0.062, 0.043, 0.04);
  egg(head, '#f78a8b', 0, -0.155, 0.262, 0.042, 0.064, 0.027);
  bake(head);
  rod(tail, c, [0, 0, 0], [0, 0.162, -0.155], 0.061, 0.061);
  rod(tail, w, [0, 0.148, -0.155], [0, 0.35, -0.127], 0.064, 0.017);
  bake(tail);
  for (let i = 0; i < 4; i++) {
    let l = node(body, i % 2 ? 0.113 : -0.113, 0, i >= 2 ? 0.211 : -0.225);
    legs.push(l);
    cyl(l, w, 0, -0.161, 0, 0.069, 0.043, 0.268);
    egg(l, w, 0, -0.302, 0.032, 0.062, 0.065, 0.09);
    bake(l);
  }
  shade(root, 0.244, 0.44);
  root.userData.animate = (t, speed) => {
    tail.rotation.z = 0.75 * sin(t * 11);
    body.position.y = 0.36 + Math.abs(sin(t * 12)) * 0.047 * speed;
    head.rotation.z = sin(t * 3) * 0.111;
    head.rotation.y = cos(t * 2.34) * 0.193;
    legs.forEach((l, i) => (l.rotation.x = sin(t * 14) * speed * ([1, 2].includes(i) ? 1 : -1) * 0.71));
  };
  return root;
}

// An echo, made of starlight, accompanies the guardian after the first signal.
export function echo() {
  const root = node(),
    fur = '#28203f',
    lilac = '!#bc56fe',
    ice = '!#58eaff';
  const body = node(root),
    head = node(root, 0, 0.267, 0.133),
    tail = node(root, 0, -0.05, -0.23);
  egg(body, fur, 0, -0.014, 0, 0.181, 0.217, 0.27);
  for (let s of [-1, 1]) {
    egg(body, fur, s * 0.101, -0.129, 0.146, 0.074, 0.132, 0.086);
    egg(body, '#633692', s * 0.098, -0.215, 0.176, 0.071, 0.043, 0.095);
    egg(head, fur, s * 0.205, 0.003, 0.005, 0.129, 0.085, 0.153);
    rod(head, fur, [s * 0.144, 0.128, 0.012], [s * 0.318, 0.471, -0.078], 0.144, 0.008, 5);
    rod(head, lilac, [s * 0.185, 0.175, 0.096], [s * 0.293, 0.406, -0.022], 0.083, 0.001, 4);
    const a = node(head, s * 0.137, 0.005, 0.225);
    a.rotation.z = -s * 0.241;
    egg(a, dark, 0, 0, 0, 0.106, 0.131, 0.049);
    egg(a, ice, 0, -0.018, 0.025, 0.081, 0.109, 0.033);
    egg(a, '#111529', 0, 0.014, 0.04, 0.066, 0.087, 0.035);
    egg(a, white, -s * 0.024, 0.041, 0.068, 0.024);
  }
  egg(head, fur, 0, 0.033, 0, 0.309, 0.263, 0.254);
  egg(head, dark, 0, -0.054, 0.249, 0.024, 0.016, 0.011);
  gem(head, lilac, 0, 0.159, 0.227, 0.056, 0.094);
  gem(head, white, 0, 0.161, 0.252, 0.023, 0.047);
  gem(body, lilac, 0, -0.016, 0.262, 0.038, 0.057);
  for (let j = 0; j < 9; j++) {
    let u = j / 8,
      ang = u * 3.04;
    egg(
      tail,
      j > 6 ? lilac : j > 4 ? '#6e3caf' : fur,
      -0.243 * sin(ang),
      0.146 - 0.196 * cos(ang),
      -0.23 * sin(ang) - u * 0.127,
      0.057 + 0.041 * sin(ang)
    );
  }
  bake(tail);
  bake(head);
  bake(body);
  root.userData.animate = (t) => {
    head.rotation.z = 0.095 * sin(2 * t);
    tail.rotation.y = 0.46 * cos(4 * t);
  };
  return root;
}
