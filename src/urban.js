import * as T from "../lib/three.module.min.js";
import {
  node,
  box,
  cyl,
  egg,
  gem,
  ring,
  rod,
  mesh,
  bake,
  seed,
  rock,
  glow,
} from "./shapes.js";
import { person } from "./actors.js";
import { gateway, vehicle } from "./models.js";
import { worlds, isOpen } from "./realms.js";
import { sign } from "./city.js";
import {
  cityLimit,
  portalSquare,
  portalSites,
  labDoor,
  shops,
  roads,
  makeTraffic,
  trafficPosition,
  tickTraffic,
  signal,
  walkPath,
} from "./metropolis.js";
const ink = "#25364c",
  cream = "#fff0d4",
  gold = "#ddb86e",
  tau = 2 * Math.PI;
const materials = [];
function tile(i, rx = 1, ry = 1) {
  const key = i + ":" + rx + ":" + ry;
  if (!materials[key]) {
    if (typeof document?.createElementNS !== "function") return "#b3a69b";
    const map = new T.TextureLoader().load("art/city/tile" + i + ".webp");
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(rx, ry);
    map.anisotropy = 4;
    map.userData.shared = true;
    materials[key] = new T.MeshLambertMaterial({ map });
    materials[key].userData.shared = true;
  }
  return materials[key];
}
function flat(g, c, x, z, w, d, y = 0.004) {
  const o = mesh(g, new T.PlaneGeometry(w, d), c, x, y, z);
  o.rotation.x = -Math.PI / 2;
  o.castShadow = false;
  return o;
}
function tree(g, x, z, k = 1) {
  cyl(g, "#855631", x, 1.4 * k, z, 0.17 * k, 0.28 * k, 2.8 * k, 7);
  for (let j = 0; j < 5; j++)
    rock(
      g,
      ["#4c9b5b", "#70bd61", "#87c96b", "#3d8550", "#6eb655"][j],
      x + Math.sin(j * 2.4) * 0.9 * k,
      2.8 * k + Math.cos(j) * 0.68 * k,
      z + Math.cos(j * 2.4) * 0.9 * k,
      1.24 * k,
      1.32 * k,
      1.24 * k,
      1,
    );
}
function light(g, x, z) {
  cyl(g, ink, x, 1.7, z, 0.075, 0.16, 3.4, 8);
  rod(g, ink, [x, 3.2, z], [x + 0.55, 3.45, z], 0.075);
  box(g, "#435365", x + 0.57, 3.47, z, 0.72, 0.19, 0.43);
  box(g, "!#ffeed2", x + 0.57, 3.34, z, 0.56, 0.08, 0.32);
}
function building(root, solid, occluders, x, z, w, d, h, i) {
  const o = node(root, x, 0, z);
  box(
    o,
    ["#ffdeb2", "#6fafbb", "#c56c61", "#ae9bcc"][i % 4],
    0,
    h / 2,
    0,
    w,
    h,
    d,
  );
  // Separate facade planes ensure their hand-painted floors do not stretch.
  for (let s of [-1, 1]) {
    const front = mesh(
      o,
      new T.PlaneGeometry(w - 0.08, h - 0.12),
      tile(
        i % 4,
        Math.max(1, Math.round(w / 7)),
        Math.max(1, Math.round(h / 7.3)),
      ),
      0,
      h / 2,
      s * (d / 2 + 0.018),
    );
    front.rotation.y = s === 1 ? 0 : Math.PI;
    const side = mesh(
      o,
      new T.PlaneGeometry(d - 0.08, h - 0.12),
      tile(
        i % 4,
        Math.max(1, Math.round(d / 7)),
        Math.max(1, Math.round(h / 7.3)),
      ),
      s * (w / 2 + 0.018),
      h / 2,
      0,
    );
    side.rotation.y = (s * Math.PI) / 2;
  }
  const trim = "#e7d0b6";
  box(o, trim, 0, 0.25, 0, w + 0.22, 0.5, d + 0.22);
  box(o, ink, 0, h + 0.1, 0, w + 0.46, 0.3, d + 0.46);
  if (i % 3 === 0) {
    const roof = box(o, tile(6, 2, 2), 0, h + 0.6, 0, w * 0.84, 1, d * 0.87);
    box(o, "#7d473e", 0, h + 1.21, 0, w * 0.85, 0.19, d * 0.88);
  } else {
    box(o, "#67758b", 0, h + 0.42, 0, w * 0.74, 0.5, d * 0.77);
    box(o, "#91b7c3", w * 0.19, h + 1, 0, w * 0.31, 0.75, d * 0.4);
  }
  for (let s of [-1, 1]) {
    box(o, trim, s * (w / 2 + 0.03), h * 0.51, 0, 0.17, 0.25, d + 0.2);
    box(o, trim, 0, h * 0.51, s * (d / 2 + 0.03), w + 0.2, 0.25, 0.17);
  }
  box(o, ink, 0, 1.29, d / 2 + 0.055, 1.45, 2.55, 0.08);
  box(o, "#5c9cab", 0, 1.36, d / 2 + 0.106, 1.12, 2.23, 0.06);
  bake(o);
  solid.push({ x, z, w: w / 2, d: d / 2, tall: true });
  occluders.push({ x, z, w: w / 2 + 0.25, d: d / 2 + 0.25, obj: o });
  return o;
}
function store(root, solid, occluders, i) {
  const s = shops[i],
    [x, z] = s.pos;
  // Door is just south of the building and stays available on foot.
  const o = building(root, solid, occluders, x, z - 5, 9, 7, 5.7, i);
  box(o, ink, 0, 1.45, 3.59, 2.1, 2.75, 0.14);
  box(o, "#72bbc3", 0, 1.45, 3.7, 1.83, 2.4, 0.03);
  for (let j = -5; j <= 5; j++)
    box(
      o,
      j % 2 === 0 ? cream : ["#d95852", "#47b74f", "#3586bd"][i - 1],
      j * 0.48,
      3.12,
      4,
      0.47,
      0.15,
      1.15,
    ).rotation.x = 0.2;
  sign(o, s.name.toUpperCase(), 0, 4.0, 3.63, 0, 8.3);
}
function trafficLight(g, x, z, axis, reverse = false) {
  const o = node(g, x, 0, z);
  o.rotation.y = (axis === 0 ? Math.PI / 2 : 0) + (reverse ? Math.PI : 0);
  cyl(o, ink, 0, 1.45, 0, 0.09, 0.14, 2.9);
  box(o, "#243142", 0, 3.35, 0, 0.5, 1.25, 0.36);
  const lights = [];
  for (let j = 0; j < 3; j++) {
    const m = new T.MeshBasicMaterial({ color: 0x362f35 });
    egg(o, m, 0, 3.73 - j * 0.37, 0.2, 0.169, 0.169, 0.075);
    lights.push(m);
  }
  return { lights, axis, x, z };
}
export function urban(root, solid, occluders) {
  const rnd = seed(4902),
    g = node(root),
    lamps = [];
  const roadc = tile(5, 27, 2),
    crossc = tile(5, 2, 27),
    pave = "#c8bab0";
  // Continuous arterial grid punctuated by the original historic center.
  for (const axis of [0, 1])
    for (const line of roads) {
      const segments =
        line === 0
          ? [
              [-113, -37],
              [37, 113],
            ]
          : [[-113, 113]];
      for (const [lo, hi] of segments) {
        const len = hi - lo,
          mid = (lo + hi) / 2,
          x = axis === 0 ? mid : line,
          z = axis === 0 ? line : mid;
        flat(
          root,
          axis === 0 ? roadc : crossc,
          x,
          z,
          axis === 0 ? len : 8.3,
          axis === 0 ? 8.3 : len,
          0.005,
        );
        const intersections = roads.filter((q) => q > lo && q < hi);
        const breaks = [
          lo,
          ...intersections.flatMap((q) => [q - 5.95, q + 5.95]),
          hi,
        ];
        for (let j = 0; j < breaks.length - 1; j += 2) {
          const length = breaks[j + 1] - breaks[j],
            center = (breaks[j] + breaks[j + 1]) / 2;
          for (let s of [-1, 1])
            if (length > 0.01)
              box(
                g,
                pave,
                axis ? line + s * 5 : center,
                0.05,
                axis ? center : line + s * 5,
                axis ? 1.65 : length,
                0.13,
                axis ? length : 1.65,
              );
        }
        for (let a = lo + 2; a < hi - 1; a += 4) {
          if (roads.some((b) => Math.abs(a - b) < 6)) continue;
          box(
            g,
            "#ead785",
            axis ? line : a,
            0.018,
            axis ? a : line,
            axis ? 0.13 : 2.1,
            0.012,
            axis ? 2.1 : 0.13,
          );
        }
      }
    }
  for (const x of roads)
    for (const z of roads) {
      if (x === 0 && z === 0) continue;
      // paint zebra crossings and place functional signals at each intersection.
      for (let s of [-1, 1])
        for (let i = -3; i <= 3; i++) {
          box(g, cream, x + i * 1.04, 0.027, z + s * 4.65, 0.57, 0.012, 1.36);
          box(g, cream, x + s * 4.65, 0.027, z + i * 1.04, 1.36, 0.012, 0.57);
        }
      lamps.push(
        trafficLight(root, x - 5.4, z - 5.4, 0),
        trafficLight(root, x + 5.4, z + 5.4, 1),
        trafficLight(root, x + 5.4, z - 5.4, 0, true),
        trafficLight(root, x - 5.4, z + 5.4, 1, true),
      );
      // signal() uses intersection coordinates, not pole coordinates.
      for (let j = lamps.length - 4; j < lamps.length; j++)
        Object.assign(lamps[j], { x, z });
    }
  const bounds = [-113, -96, -60, 0, 60, 96, 113];
  for (let a = 0; a < bounds.length - 1; a++)
    for (let b = 0; b < bounds.length - 1; b++) {
      const x0 = bounds[a] + 7,
        x1 = bounds[a + 1] - 7,
        z0 = bounds[b] + 7,
        z1 = bounds[b + 1] - 7;
      if (x1 - x0 < 2 || z1 - z0 < 2) continue;
      const cx = (x0 + x1) / 2,
        cz = (z0 + z1) / 2;
      if (Math.abs(cx) < 48 && Math.abs(cz) < 48) continue;
      const park = Math.abs(cx + 33) < 22 && Math.abs(cz + 79) < 19;
      const block = node(root);
      flat(block, pave, cx, cz, x1 - x0 + 2, z1 - z0 + 2, 0.002);
      for (let x = x0 + 4; x <= x1 - 3; x += 11)
        for (let z = z0 + 4; z <= z1 - 3; z += 11) {
          if (
            park ||
            Math.hypot(x - labDoor[0], z - labDoor[1]) < 16 ||
            shops.some((s) => Math.hypot(x - s.pos[0], z - (s.pos[1] - 3)) < 11)
          )
            continue;
          if (rnd() < 0.19) {
            tree(block, x, z, 1.15);
            continue;
          }
          const w = 6.2 + rnd() * 2.4,
            d = 6.1 + rnd() * 2.7,
            h =
              6.3 +
              rnd() * (Math.max(Math.abs(cx), Math.abs(cz)) > 88 ? 10 : 15);
          building(
            root,
            solid,
            occluders,
            x,
            z,
            w,
            d,
            h,
            Math.floor(rnd() * 4),
          );
        }
      for (let x of [x0, x1])
        for (let z of [z0, z1]) {
          light(block, x, z);
          if (!park)
            tree(block, x + (x === x0 ? 2 : -2), z + (z === z0 ? 2 : -2), 0.78);
        }
      bake(block);
    }
  for (let i = 1; i < shops.length; i++) store(root, solid, occluders, i);
  // A quiet industrial alley in the far north-east. The door is not labelled on the map until the clue is found.
  const lab = node(root, labDoor[0], 0, labDoor[1] - 6);
  box(lab, tile(7, 2, 1), 0, 3.7, 0, 12, 7.4, 8);
  box(lab, ink, 0, 7.65, 0, 12.5, 0.55, 8.25);
  box(lab, "#273246", 0, 2.04, 4.09, 3.6, 4.08, 0.36);
  for (let i = -2; i <= 2; i++)
    box(lab, "#65768a", i * 0.63, 2.04, 4.31, 0.56, 3.9, 0.08);
  for (let x of [-4.5, 4.5]) {
    box(lab, "#172c42", x, 4.85, 4.09, 2.2, 1.43, 0.16);
    box(lab, "#5e8b83", x, 4.85, 4.19, 1.92, 1.14, 0.07);
    rod(lab, "#9d9a8c", [x, 4.1, 4.28], [x + 0.6, 5.54, 4.28], 0.075);
  }
  box(lab, "!#f2b859", 0, 4.38, 4.25, 2.7, 0.13, 0.12);
  sign(lab, "ACCESO RESTRINGIDO", 0, 5.84, 4.14, 0, 5.7);
  bake(lab);
  solid.push({ x: labDoor[0], z: labDoor[1] - 6, w: 6, d: 4, tall: true });
  occluders.push({
    x: labDoor[0],
    z: labDoor[1] - 6,
    w: 6.2,
    d: 4.2,
    obj: lab,
  });
  // Seven distinct physical arches. Dark stone seals visually distinguish the locked portals.
  const plaza = node(root, portalSquare[0], 0, portalSquare[1]);
  cyl(plaza, "#a9adbb", 0, 0.015, 0, 16.2, 16.4, 0.14, 64);
  const disk = cyl(plaza, tile(4, 5, 5), 0, 0.096, 0, 15.7, 15.7, 0.015, 64);
  for (let r of [5.3, 10.8, 15.9])
    ring(plaza, "#d6b16a", 0, 0.105, 0, r, 0.07).rotation.x = Math.PI / 2;
  const gates = portalSites.map(([x, z], i) => {
    const o = node(root, x, 0.13, z),
      yaw = Math.atan2(portalSquare[0] - x, portalSquare[1] - z);
    o.rotation.y = yaw;
    const active = gateway(worlds[i].color),
      closed = node(o);
    o.add(active);
    active.scale.setScalar(1.08);
    ring(closed, "#555267", 0, 2.16, 0, 1.93, 0.245);
    ring(closed, "#a48e65", 0, 2.16, 0.14, 2.0, 0.055);
    cyl(closed, "#333548", 0, 2.16, 0, 1.75, 1.75, 0.08, 40).rotation.x =
      Math.PI / 2;
    for (let s of [-1, 1])
      box(closed, "#515970", s * 1.96, 0.9, 0, 0.67, 1.8, 0.84);
    gem(closed, "#bca16a", 0, 2.18, 0.13, 0.33, 0.48);
    bake(closed);
    sign(o, worlds[i].name.toUpperCase(), 0, 4.55, 0.12, 0, 3.6);
    return { o, active, closed };
  });
  sign(plaza, "PLAZA DE LOS SIETE PORTALES", 0, 2.6, 15.2, Math.PI, 10);
  bake(plaza);
  bake(g);
  const traffic = makeTraffic();
  const vehicles = traffic.map((c) => {
    const o = vehicle(!c.moto, !!(c.paint % 2), c.paint);
    root.add(o);
    const driver = person({ skin: c.id % 4 }, c.id % 3);
    driver.scale.setScalar(c.moto ? 0.83 : 0.68);
    driver.position.set(
      c.moto ? 0 : -0.33,
      c.moto ? 0.27 : 0.34,
      c.moto ? -0.15 : 0.08,
    );
    o.add(driver);
    return { o, driver };
  });
  const ringTraffic = Array.from({ length: 10 }, (_, i) => {
    const moto = i % 3 === 0,
      o = vehicle(!moto, i % 2 === 0, i % 4);
    root.add(o);
    const d = person({ skin: i % 4 }, i % 3);
    d.scale.setScalar(moto ? 0.83 : 0.68);
    d.position.set(moto ? 0 : -0.33, moto ? 0.27 : 0.34, moto ? -0.15 : 0.08);
    o.add(d);
    return { o, d, moto };
  });
  const walkers = Array.from({ length: 44 }, (_, i) => {
    const p = person({ skin: i % 4 }, i % 3);
    root.add(p);
    return p;
  });
  let last = 0;
  return (S, t) => {
    const p = S.p,
      dt = Math.min(0.075, Math.max(0, t - last));
    last = t;
    tickTraffic(traffic, t, dt, p);
    const visible = (x, z) => Math.hypot(x - p.x, z - p.z) < 67;
    for (let i = 0; i < traffic.length; i++) {
      const c = traffic[i],
        [x, z] = trafficPosition(c),
        { o, driver } = vehicles[i];
      o.visible = visible(x, z);
      if (!o.visible) continue;
      o.position.set(x, 0, z);
      o.rotation.y =
        c.axis === 0 ? (c.d * Math.PI) / 2 : c.d === 1 ? 0 : Math.PI;
      o.userData.animate(t, c.speed / 7);
      driver.userData.animate(t, 0, false, 0, true);
    }
    ringTraffic.forEach(({ o, d }, i) => {
      const radius = i % 2 === 0 ? 32.25 : 35.75,
        dir = i % 2 === 0 ? 1 : -1;
      let span = radius * 2,
        k =
          (((t * 5.6 * dir + i * span * 0.8) % (4 * span)) + 4 * span) %
          (4 * span),
        a = Math.floor(k / span),
        f = (k % span) - radius;
      let [x, z, yaw] = [
        [f, -radius, Math.PI / 2],
        [radius, f, 0],
        [-f, radius, -Math.PI / 2],
        [-radius, -f, Math.PI],
      ][a];
      o.visible = visible(x, z);
      if (!o.visible) return;
      o.position.set(x, 0, z);
      o.rotation.y = yaw + (dir < 0 ? Math.PI : 0);
      o.userData.animate(t, 0.65);
      d.userData.animate(t, 0, false, 0, true);
    });
    for (let i = 0; i < walkers.length; i++) {
      let [x, z, yaw] = walkPath(i, t);
      if (i >= 36) {
        const r = 29.4,
          k = (t * (1.14 + (i % 3) * 0.1) + (i - 36) * 29.4) % (8 * r),
          a = Math.floor(k / (2 * r)),
          f = (k % (2 * r)) - r;
        [x, z, yaw] = [
          [f, -r, Math.PI / 2],
          [r, f, 0],
          [-f, r, -Math.PI / 2],
          [-r, -f, Math.PI],
        ][a];
      }
      const o = walkers[i];
      o.visible = visible(x, z);
      if (!o.visible) continue;
      o.position.set(x, 0.1, z);
      o.rotation.y = yaw;
      o.userData.animate(t + i, 0.58, false, 0);
    }
    const colors = [0xff4e4b, 0xffc445, 0x48ff89],
      names = ["red", "amber", "green"];
    lamps.forEach((l) =>
      l.lights.forEach((m, i) =>
        m.color.set(
          signal(t, l.x, l.z, l.axis) === names[i] ? colors[i] : 0x2e333d,
        ),
      ),
    );
    gates.forEach(({ o, active, closed }, i) => {
      o.visible = visible(o.position.x, o.position.z);
      const open = isOpen(p, i) && (i !== 0 || p.end);
      active.visible = open;
      closed.visible = !open;
      if (open && o.visible) active.userData.animate(t);
    });
  };
}
