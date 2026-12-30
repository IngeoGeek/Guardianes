import * as T from '../lib/three.module.min.js';
export const tau = 2 * Math.PI,
  { sin, cos } = Math;
export function seed(k) {
  return () => (k = (Math.imul(1664525, k) + 1013904223) >>> 0) / 4294967296;
}
// Three-band illumination for the original stylized anime models.
const toonRamp=new T.DataTexture(new Uint8Array([94,167,242]),3,1,T.RedFormat);
toonRamp.minFilter=toonRamp.magFilter=T.NearestFilter;
toonRamp.generateMipmaps=false;toonRamp.needsUpdate=true;toonRamp.userData.shared=true;
const toon=opts=>new T.MeshToonMaterial({gradientMap:toonRamp,...opts});
const edgeMaterial=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:true,
  uniforms:{width:{value:.014}},
  vertexShader:'uniform float width;void main(){vec3 p=position+normal*width;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
  fragmentShader:'void main(){gl_FragColor=vec4(.075,.045,.13,1.0);}'
});
edgeMaterial.userData.shared=true;
export function inkOutline(root){
  const list=[];root.traverse(m=>{if(m.isMesh&&m.material?.isMeshToonMaterial&&m.geometry?.attributes?.normal&&!m.userData.outlined)list.push(m)});
  for(const m of list){const o=new T.Mesh(m.geometry,edgeMaterial);o.castShadow=o.receiveShadow=false;o.userData.outline=true;m.userData.outlined=true;m.add(o)}
  return root;
}
const geometries = new Map(),
  mats = new Map();
function shape(key, fn) {
  if (!geometries.has(key)) {
    let g = fn();
    g.userData.shared = true;
    geometries.set(key, g);
  }
  return geometries.get(key);
}
export function mat(c) {
  if (c.isMaterial) return c;
  if (!mats.has(c)) {
    let m =
      String(c)[0] === '!'
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : toon({ color: c });
    m.userData.shared = true;
    mats.set(c, m);
  }
  return mats.get(c);
}
export function node(parent, x = 0, y = 0, z = 0) {
  const n = new T.Group();
  n.position.set(x, y, z);
  parent?.add(n);
  return n;
}
export function mesh(parent, g, c, x, y, z, a = 1, b = 1, d = 1) {
  let o = new T.Mesh(g, mat(c));
  o.position.set(x, y, z);
  o.scale.set(a, b, d);
  o.castShadow = o.receiveShadow = !o.material.isMeshBasicMaterial;
  parent?.add(o);
  return o;
}
export const box = (p, c, x, y, z, w, h, d) =>
  mesh(
    p,
    shape('b', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
    w,
    h,
    d
  );
export const egg = (p, c, x, y, z, a, b = a, d = a) =>
  mesh(
    p,
    shape('s', () => new T.SphereGeometry(1, 12, 9)),
    c,
    x,
    y,
    z,
    a,
    b,
    d
  );
export const rock = (p, c, x, y, z, a, b = a, d = a, sub = 0) =>
  mesh(
    p,
    shape('r' + sub, () => new T.IcosahedronGeometry(1, sub)),
    c,
    x,
    y,
    z,
    a,
    b,
    d
  );
export function cyl(p, c, x, y, z, rt, rb, h, n = 12) {
  let r = Math.max(rt, rb);
  return mesh(
    p,
    shape([rt / r, rb / r, n].join(','), () => new T.CylinderGeometry(rt / r, rb / r, 1, n)),
    c,
    x,
    y,
    z,
    r,
    h,
    r
  );
}
export const gem = (p, c, x, y, z, r, h = r) =>
  mesh(
    p,
    shape('gem', () => new T.OctahedronGeometry(1)),
    c,
    x,
    y,
    z,
    r,
    h,
    r
  );
export const ring = (p, c, x, y, z, r, w = 0.04) =>
  mesh(
    p,
    shape('r' + r + ':' + w, () => new T.TorusGeometry(r, w, 6, 32)),
    c,
    x,
    y,
    z
  );
export function rod(p, c, a, b, r, s = r, n = 8) {
  let dir = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)),
    m = cyl(p, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, s, r, dir.length(), n);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
  return m;
}
export function tex(size, draw, h = size) {
  let el = document.createElement('canvas');
  el.width = size;
  el.height = h;
  draw(el.getContext('2d'), size, h);
  let t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
let grad;
export function glow(p, color, x, y, z, w = 1, opacity = 0.5) {
  if (!grad) {
    grad = tex(96, (ctx) => {
      let g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.2, '#ffffff99');
      g.addColorStop(1, '#ffffff00');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 96, 96);
    });
    grad.userData.shared = true;
  }
  let m = new T.SpriteMaterial({
    map: grad,
    color,
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity,
  });
  let s = new T.Sprite(m);
  s.position.set(x, y, z);
  s.scale.set(w, w, 1);
  p.add(s);
  return s;
}
export function shade(p, w = 0.58, d = 0.42) {
  const m = new T.MeshBasicMaterial({
    color: 0x301b44,
    opacity: 0.26,
    transparent: true,
    depthWrite: false,
  });
  const s = cyl(p, m, 0, 0.025, 0, w, w, 0.006, 26);
  s.scale.z = d;
  return s;
}
// Bake the static world into indexed vertex-colour batches. Articulated joints stay separate.
export function bake(root) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    groups = new Map(),
    rm = [];
  root.traverse((m) => {
    if (
      !m.isMesh ||
      m.material.map ||
      m.material.transparent ||
      m.material.vertexColors ||
      m.isInstancedMesh
    )
      return;
    let k = m.material.isMeshBasicMaterial ? 'unlit' : 'lit';
    if (!groups.has(k)) groups.set(k, { p: [], n: [], c: [], idx: [] });
    let { p, n, c, idx } = groups.get(k),
      off = p.length / 3,
      co = m.material.color,
      g = m.geometry,
      { position, normal } = g.attributes;
    let v = new T.Vector3(),
      M = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld),
      N = new T.Matrix3().getNormalMatrix(M);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(M);
      p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyNormalMatrix(N);
      n.push(v.x, v.y, v.z);
      c.push(co.r, co.g, co.b);
    }
    if (g.index) {
      for (let i = 0; i < g.index.count; i++) idx.push(off + g.index.getX(i));
    } else for (let i = 0; i < position.count; i++) idx.push(off + i);
    rm.push(m);
  });
  for (let m of rm) m.removeFromParent();
  for (let [key, { p, n, c, idx }] of groups) {
    const g = new T.BufferGeometry();
    for (const [k, a] of [
      ['position', p],
      ['normal', n],
      ['color', c],
    ])
      g.setAttribute(k, new T.Float32BufferAttribute(a, 3));
    g.setIndex(idx);
    const m =
      key == 'unlit'
        ? new T.MeshBasicMaterial({ vertexColors: true })
        : toon({ vertexColors: true });
    mesh(root, g, m, 0, 0, 0);
  }
  return root;
}
export function free(root) {
  const done = new Set();
  function drop(o) {
    if (o && !done.has(o) && !o.userData?.shared) {
      o.dispose?.();
      done.add(o);
    }
  }
  root.traverse((m) => {
    if (m.isMesh) drop(m.geometry);
    if (m.material) {
      drop(m.material.map);
      drop(m.material);
    }
  });
  root.removeFromParent();
}
