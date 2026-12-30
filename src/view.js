import * as T from "../lib/three.module.min.js";
import {
  node,
  inkOutline,
  box,
  cyl,
  egg,
  ring,
  rod,
  gem,
  rock,
  glow,
  bake,
  free,
  sin,
  cos,
  tau,
  seed,
} from "./shapes.js";
import { land } from "./lands.js";
import { shop } from "./city.js";
import { worlds, isRealm, realmId } from "./realms.js";
import { home, town } from "./places.js";
import { person, dog, echo } from "./actors.js";
import { coins, chests, hoops, shades, neighbors } from "./data.js";
const clamp = T.MathUtils.clamp,
  v = new T.Vector3();
export class View {
  constructor(el, opts, invalidate = () => {}) {
    this.opts = opts;
    this.invalidate = invalidate;
    const r = (this.r = new T.WebGLRenderer({
      canvas: el,
      antialias: true,
      powerPreference: "high-performance",
      alpha: false,
    }));
    r.shadowMap.type = T.PCFShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color(0xb1e3ff);
    this.cam = new T.PerspectiveCamera(53, 1, 0.06, 225);
    this.scene.fog = new T.FogExp2(0xb8ddfb, 0.014);
    this.hemi = new T.HemisphereLight(0xfff6ee, 0xffd8e9, 1.79);
    this.sun = new T.DirectionalLight(0xffead1, 2.16);
    this.sun.position.set(-12, 21, 9);
    this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, {
      left: -27,
      right: 27,
      top: 27,
      bottom: -27,
      near: 0.4,
      far: 77,
    });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.shadow.mapSize.set(1536, 1536);
    this.sun.shadow.bias = -0.00017;
    this.sun.shadow.normalBias = 0.026;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    const fill = new T.DirectionalLight(0x9ae3ff, 0.58);
    fill.position.set(2, 3, -8);
    this.scene.add(fill);
    const map = new T.TextureLoader().load("art/cielo.webp", invalidate);
    map.wrapS = T.RepeatWrapping;
    map.repeat.x = 2;
    map.offset.x = 0.62;
    map.colorSpace = T.SRGBColorSpace;
    this.sky = new T.Mesh(
      new T.CylinderGeometry(87, 87, 98, 80, 1, true),
      new T.MeshBasicMaterial({
        map,
        side: T.BackSide,
        fog: false,
        depthWrite: false,
      }),
    );
    this.sky.scale.x = -1;
    this.sky.renderOrder = -3;
    this.scene.add(this.sky);
    this.rooms = {};
    this.world = node(this.scene);
    this.guide = inkOutline(dog());
    this.world.add(this.guide);
    this.noxu = inkOutline(echo());
    glow(this.noxu, 0xaf43ff, 0, 0.137, 0, 1.67, 0.57);
    this.world.add(this.noxu);
    this.celestial=node(this.noxu);
    for(let i=0;i<3;i++){
      let orbit=ring(this.celestial,i===1?"!#f3ceff":"!#ad6cff",0,.55,0,.81+i*.12,.024);
      orbit.rotation.x=1.02+i*.46;orbit.rotation.z=i*1.06;
      gem(this.celestial,"!#bdfcff",Math.sin(i*2.094)*.8,.55,Math.cos(i*2.094)*.8,.095,.17);
    }
    glow(this.celestial,0xd58aff,0,.62,0,2.7,.45);this.celestial.visible=false;
    this.coreHalo=node(this.world);
    for(let i=0;i<7;i++){let a=i*tau/7;gem(this.coreHalo,"!"+worlds[i].color,Math.sin(a)*1.5,.4,Math.cos(a)*1.5,.09,.16)}
    this.coreHalo.visible=false;

    this.dais = node(this.scene);
    cyl(this.dais, "#283a6e", 0, -0.115, 0, 1.044, 1.119, 0.218, 48);
    for (let r of [0.85, 1.045])
      ring(this.dais, "!#ffcc63", 0, 0, 0, r, 0.021).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++)
      gem(
        this.dais,
        "!#8afcff",
        0.95 * cos((i * tau) / 12),
        0,
        0.95 * sin((i * tau) / 12),
        0.048,
        0.025,
      );
    bake(this.dais);
    this.light = node(this.scene);
    this.light.add(new T.PointLight(0xaacfff, 1.5, 4));
    const rnd = seed(301);
    this.pollen = new T.BufferGeometry();
    let points = [];
    for (let i = 0; i < 420; i++)
      points.push(rnd() * 48 - 24, rnd() * 9, rnd() * 48 - 24);
    this.pollen.setAttribute(
      "position",
      new T.Float32BufferAttribute(points, 3),
    );
    this.motes = new T.Points(
      this.pollen,
      new T.PointsMaterial({
        size: 0.057,
        color: 0xfffec8,
        transparent: true,
        opacity: 0.77,
        depthWrite: false,
      }),
    );
    this.world.add(this.motes);
    this.meteor = node(this.world);
    egg(this.meteor, "!#fff4ad", 0, 0, 0, 1.16);
    glow(this.meteor, 0xfd5839, 0, 0, 0, 14, 1);
    glow(this.meteor, 0xffeda6, 0, 0, 0, 6, 1);
    for (let i = 0; i < 21; i++) {
      let f = i / 21;
      egg(
        this.meteor,
        i < 4 ? "!#ffdf69" : "!#ff6948",
        -i * 1.25,
        i * 0.66,
        -i * 0.07,
        1.85 - f * 0.896,
        1.151 - f * 0.959,
        0.858 - f * 0.78,
      ).rotation.z = -0.47;
      glow(this.meteor, 0xff8e28, -i * 1.23, i * 0.66, 0, 6.1 - f * 5, 0.88);
    }
    this.pulses = [];
    this.resize();
    this.budget = 0;
  }
  resize() {
    const w = innerWidth,
      h = innerHeight;
    let low =
      this.opts.quality === "low" ||
      (this.opts.quality === "auto" && this.slow);
    this.r.setPixelRatio(
      Math.min(
        devicePixelRatio,
        Math.sqrt(
          (low ? 650000 : this.opts.quality === "high" ? 4000000 : 1670000) /
            (w * h),
        ),
        low ? 1 : this.opts.quality === "high" ? 2 : 1.7,
      ),
    );
    this.r.setSize(w, h, false);
    this.r.shadowMap.enabled = !low;
    const shadowSize=this.opts.quality==="high"?2048:1536;
    if(this.sun.shadow.mapSize.x!==shadowSize){
      this.sun.shadow.map?.dispose();this.sun.shadow.map=null;
      this.sun.shadow.mapSize.set(shadowSize,shadowSize);
    }
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
  }
  avatar(a) {
    if (this.hero) free(this.hero);
    this.hero = inkOutline(person(a));
    this.armor=node(this.hero);
    for(let side of [-1,1]){
      gem(this.armor,"#e5a844",side*.32,1.09,-.01,.13,.15);
      box(this.armor,"#edc16a",side*.21,.91,-.28,.10,.36,.08);
    }
    ring(this.armor,"!#ffda65",0,.75,0,.35,.026).rotation.x=Math.PI/2;
    bake(this.armor);this.armor.visible=false;
    this.scene.add(this.hero);
  }
  room(name) {
    for (const k of Object.keys(this.rooms))
      if ((k.startsWith("rift") || k === "lab") && k !== name) {
        free(this.rooms[k].root);
        delete this.rooms[k];
      }
    if (!this.rooms[name]) {
      let room = (this.rooms[name] =
        name.startsWith("rift") || name === "lab"
          ? land(
              this.world,
              name === "lab" ? 0 : +name.slice(4),
              this.invalidate,
              name === "lab",
            )
          : (name === "shop" ? shop : name === "home" ? home : town)(
              this.world,
            ));
      if (name === "town") {
        this.npcs = neighbors.map((n, i) => {
          let m = person({ skin: [2, 1, 1][i] }, i);
          room.root.add(m);
          return m;
        });
        this.tokens = coins.map(([x, z]) => {
          let o = node(room.root, x, 0.71, z);
          cyl(o, "#ffa700", 0, 0, 0, 0.212, 0.212, 0.073, 20).rotation.x =
            Math.PI / 2;
          ring(o, "!#ffdf72", 0, 0, 0, 0.207, 0.027);
          gem(o, "!#fff6aa", 0, 0, 0, 0.09, 0.145);
          glow(o, 0xffc934, 0, 0, 0, 0.93, 0.6);
          bake(o);
          return o;
        });
        this.rings = hoops.map(([x, z, h], i) => {
          let a = node(room.root, x, 1.14 + h * 0.94, z);
          ring(a, "!#fb9025", 0, 0, 0, 1.077, 0.096);
          ring(a, "!#fff87e", 0, 0, 0, 1.069, 0.05);
          ring(a, "!#ffefb4", 0, 0, 0, 1.244, 0.02);
          for (let j = 0; j < 8; j++)
            gem(
              a,
              "!#fffa70",
              1.24 * cos(j * 0.7854),
              1.24 * sin(j * 0.7854),
              0,
              0.073,
              0.12,
            );
          bake(a);
          return a;
        });
        this.enemies = shades.map(([x, z]) => {
          let a = node(room.root, x, 1, z);
          egg(a, "#3b225e", 0, 0, 0, 0.546, 0.56, 0.487);
          for (let j of [-1, 1]) {
            rod(
              a,
              "#67369e",
              [j * 0.256, 0.262, 0],
              [j * 0.661, 0.805, 0],
              0.219,
              0.01,
            );
            egg(
              a,
              "!#ff85fe",
              j * 0.212,
              0.041,
              0.438,
              0.1,
              0.19,
              0.046,
            ).rotation.z = j * -0.29;
          }
          gem(a, "!#ff81fd", 0, 0.326, 0.417, 0.066, 0.114);
          for (let i = 0; i < 4; i++)
            rod(
              a,
              "#57238c",
              [(i - 1.5) * 0.168, -0.223, 0.13],
              [(i - 1.5) * 0.25, -0.806 + 0.151 * (i % 2), 0.13],
              0.183,
              0.006,
            );
          glow(a, 0xd952ff, 0, 0, 0, 2.571, 0.55);
          bake(a);
          return a;
        });
        this.danger = node(room.root);
        ring(this.danger, "!#ff2844", 0, 0.081, 0, 1.82, 0.073).rotation.x =
          Math.PI / 2;
        this.disc = cyl(
          this.danger,
          new T.MeshBasicMaterial({
            color: 0xff2d2d,
            opacity: 0.345,
            transparent: true,
            depthWrite: false,
          }),
          0,
          0.043,
          0,
          1.8,
          1.8,
          0.008,
          40,
        );
        this.danger.visible = false;
      }
    }
    for (let [k, rm] of Object.entries(this.rooms))
      rm.root.visible = k === name;
    this.area = name;
    this.space = this.rooms[name];
    return this.space.solid;
  }
  burst(x, y, z, color = 0xffc133, size = 1) {
    const b = node(this.world, x, y, z);
    const c = "!#" + color.toString(16).padStart(6, "0");
    for (let j = 0; j < 14; j++) {
      let t = j * 2.399;
      gem(
        b,
        c,
        cos(t) * (0.54 + 0.15 * (j % 3)),
        0.201 + (j % 5) * 0.174,
        sin(t) * (0.54 + 0.1 * (j % 3)),
        0.046,
        0.128,
      );
    }
    ring(b, c, 0, 0.101, 0, 0.887, 0.027).rotation.x = Math.PI / 2;
    glow(b, color, 0, 0.44, 0, 1.67);
    bake(b);
    this.pulses.push({ b, at: performance.now(), size });
  }
  ray(p, to) {
    const b = node(this.world);
    const a = [p.x, 1.092 + p.y, p.z];
    rod(b, "!#3fdaff", a, to, 0.072, 0.116);
    rod(b, "!#ffffff", a, to, 0.044, 0.075);
    this.pulses.push({ b, at: performance.now(), shot: true });
    this.burst(...to, 0x64eaff, 1.64);
  }
  portrait(a, t) {
    if (this.hero) this.hero.visible = true;
    if (this.preview !== JSON.stringify(a)) {
      this.avatar(a);
      this.preview = JSON.stringify(a);
    }
    this.world.visible = false;
    if(this.coreHalo) this.coreHalo.visible=false;
    this.dais.visible = true;
    this.sky.visible = !!this.sky.material.map.image;
    this.scene.background.set(0x4486c4);
    this.hemi.intensity = 1.995;
    this.sun.intensity = 2.28;
    this.hero.position.set(0, 0, 0);
    this.hero.rotation.y = -0.301 + sin(t * 0.831) * 0.345;
    this.hero.userData.animate(t, 0, false, 0);
    let cam = this.cam;
    cam.fov = 34;
    cam.position.set(0, 1.31, 3.86);
    cam.lookAt(0, 1.034, 0);
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      innerWidth * (innerWidth / innerHeight < 0.9 ? 0 : 0.206),
      innerHeight * (innerWidth / innerHeight < 0.9 ? 0.246 : 0),
      innerWidth,
      innerHeight,
    );
    if (cam.aspect < 0.9) {
      cam.position.z = 7.46;
      cam.lookAt(0, 1.034, 0);
    }
    this.sky.position.copy(cam.position);
    this.sky.position.y += 25;
    this.sky.material.color.set(0xffffff);
    this.r.render(this.scene, cam);
  }
  draw(S, t) {
    let { p, player, trail, trial, cinema } = S,
      home = p.area === "home" || p.area === "shop",
      realm = isRealm(p),
      id = realmId(p),
      ride =
        S.road?.drive ||
        (S.road?.racing &&
          (id < 2 || id === 4 || (id === 2 && S.road.q?.version === "3.3"))),
      fly = realm && id === 1 && S.road.racing,
      boss = S.road?.boss,
      hero = this.hero,
      cam = this.cam;
    this.world.visible = true;
    this.dais.visible = false;
    this.sky.visible =
      !home && !id && p.area !== "lab" && !!this.sky.material.map.image;
    this.motes.visible = !home;
    this.meteor.visible = cinema > 0;
    hero.position.set(
      p.x,
      player.y +
        (ride
          ? fly
            ? 1.434 + 0.09 * sin(t * 5)
            : S.road.vehicle === 1
              ? 0.508
              : 0.319
          : 0),
      p.z,
    );
    hero.scale.setScalar(S.road?.drive && S.road.vehicle === 1 ? 0.72 : 1);
    if (S.road?.drive && S.road.vehicle === 1) {
      hero.position.x -= 0.38 * cos(player.face);
      hero.position.z += 0.38 * sin(player.face);
      hero.position.y = player.y + 0.43;
    }
    hero.rotation.y = player.face;
    if(this.armor)this.armor.visible=!!S.road.j.armor;
    this.celestial.visible=!!S.road.j.noxuFinal;
    this.celestial.rotation.y=t*.8;
    this.noxu.scale.setScalar(S.road.j.noxuFinal?1.21:1);
    this.coreHalo.visible=!!S.road.j.homecoming&&!home&&!boss&&!ride;
    this.coreHalo.position.set(p.x,0,p.z);this.coreHalo.rotation.y=t*.31;
    hero.userData.animate(
      t,
      player.speed,
      player.y > 0.03,
      player.attack,
      ride,
    );
    this.guide.position.set(trail.x, 0, trail.z);
    if (ride) {
      const a = player.face;
      this.guide.position.set(
        p.x - 0.566 * sin(a),
        player.y + (fly ? 2 : 0.91),
        p.z - 0.566 * cos(a),
      );
    }

    this.guide.rotation.y = ride ? player.face : trail.face;
    this.guide.userData.animate(t, trail.speed);
    this.light.position.set(p.x, 2.168, p.z);
    if (cam.view?.enabled) cam.clearViewOffset();
    this.scene.background.set(home ? 0x492338 : 0x2967e1);
    let portrait = cam.aspect < 0.9,
      aim = S.aim && !home;
    cam.fov = home ? (portrait ? 65 : 52) : aim ? 42 : portrait ? 64 : 55;
    cam.updateProjectionMatrix();
    let dist = boss
        ? portrait
          ? 9.55
          : 8
        : ride
          ? 7.75
          : home
            ? portrait
              ? 5.48
              : 4.846
            : aim
              ? 4.39
              : 6.026,
      angle = p.yaw;
    let dx = sin(angle),
      dz = cos(angle);
    if (realm) {
      // Shorten the arm near the perimeter, so the camera stays in the courtyard.
      const edge = id === 1 ? 19.9 : 22.12;
      for (const [x, v] of [
        [p.x, dx],
        [p.z, dz],
      ])
        if (Math.abs(v) > 0.001)
          dist = Math.max(2.2, Math.min(dist, (Math.sign(v) * edge - x) / v));
    }
    if(p.area==="town"){
      // Do not put the camera inside a new high-rise facade.
      for(const b of this.space.solid||[]){
        if(!b.tall||Math.hypot(b.x-p.x,b.z-p.z)>Math.max(b.w,b.d)+12)continue;
        for(let k=.7;k<dist;k+=.25)
          if(Math.abs(p.x+dx*k-b.x)<b.w+.2&&Math.abs(p.z+dz*k-b.z)<b.d+.2){dist=Math.max(1.0,k-.3);break}
      }
    }
    this.noxu.visible =
      !home && !cinema && !ride && (!boss || S.road.j.noxuFinal) && p.cards.includes(0);
    if (this.noxu.visible) {
      this.noxu.position.set(
        p.x - dz * 1.13 + 0.25 * dx,
        1.244 + 0.105 * sin(t * 3),
        p.z + dx * 1.13 + 0.25 * dz,
      );
      this.noxu.rotation.y =
        angle + (player.speed > 0.05 ? Math.PI - 0.36 : 0.39);
      this.noxu.userData.animate(t);
    }
    if (!home)
      for (const b of this.space.occluders) {
        b.obj.visible = true;
        if (cinema) continue;
        for (let i = 1.12; i <= dist + 0.256; i += 0.24) {
          if (
            Math.abs(p.x + dx * i - b.x) < b.w &&
            Math.abs(p.z + dz * i - b.z) < b.d
          ) {
            b.obj.visible = false;
            break;
          }
        }
      }

    let h =
      (boss ? 5.6 : ride ? (fly ? 5.67 : 4.3) : home ? 4.123 : 2.969) +
      player.pitch * dist +
      player.y * 0.42;
    if ((realm || p.area==="town") && dist < 5.4)
      h = Math.max(2.94, h * (0.54 + (0.46 * dist) / 5.4));
    cam.position.set(p.x + dx * dist, h, p.z + dz * dist);
    cam.lookAt(
      p.x - dx * (home ? 1.323 : 1.114),
      (fly ? 2.8 : boss ? 1.727 : ride ? 1.55 : home ? 1.057 : 1.322) +
        player.y * 0.45 +
        (aim ? 0.36 : 0),
      p.z - dz * (home ? 1.323 : 1.114),
    );
    if (cinema > 0) {
      cam.position.set(0, 4.6 + Math.min(3.6, cinema * 0.58), 9.6);
      cam.lookAt(0, 14.2, -38);
      cam.fov = 58;
      cam.updateProjectionMatrix();
      const k = clamp((cinema - 1.28) / 4.1, 0, 1),
        c = portrait ? 0.43 : 1;
      this.meteor.position.set((-37 + 60 * k) * c, 40 - 30 * k, -53);
      this.meteor.visible = k > 0 && k < 1;
    }
    if (!realm) hero.visible = true;
    this.sun.color.set(0xffead1);
    const phi = (p.time * tau) / 245,
      daylight = home
        ? 1
        : cinema > 0
          ? 0.145
          : 0.16 + 0.84 * clamp(0.73 + cos(phi) * 0.86, 0, 1);
    this.sky.position.copy(cam.position);
    this.sky.position.y += 24;
    this.sky.material.color.setRGB(
      daylight ** 1.6,
      daylight ** 1.64,
      daylight ** 1.1,
    );
    this.hemi.color.set(home ? 0xfff2e5 : 0xc4d7ff);
    this.hemi.intensity = p.area==="shop" ? 1.65 : home ? 1.9 : 1.02 + daylight * 0.66;
    this.sun.intensity = home ? 1.55 : daylight * 2.14;
    this.sun.position.set(home ? -4 : -19, home ? 8 : 23, home ? -5 : 10);
    this.sun.target.position.set(
      p.area === "town" ? p.x : 0,
      0,
      p.area === "town" ? p.z : 0,
    );
    if (p.area === "town") {
      this.sun.position.x += p.x;
      this.sun.position.z += p.z;
    }
    this.scene.fog.density = p.area === "town" ? 0.0058 : 0.014;
    this.scene.fog.color.setRGB(
      0.14 + 0.369 * daylight,
      0.158 + 0.54 * daylight,
      0.304 + 0.63 * daylight,
    );
    if (cinema > 5.34 && cinema < 5.98 && this.opts.motion)
      this.hemi.intensity += 6 * (1 - (cinema - 5.34) / 0.64);
    if (realm) {
      this.scene.background.set(worlds[id].sky);
      this.scene.fog.color.set(worlds[id].sky);
      this.sun.intensity = id === 6 ? 1.85 : 2.07;
      if(id===5)this.sun.color.set(0xffbf89);else if(id===6)this.sun.color.set(0xc9abff);else this.sun.color.set(0xffead1);
      this.hemi.intensity = 1.91;
      this.sky.material.color.set(0xffffff);
      if (p.area === "lab") {
        this.scene.background.set(0x162232);
        this.scene.fog.color.set(0x34445a);
        this.hemi.intensity = 1.3;
        this.sun.intensity = 1.2;
      }
      if (ride && (id === 2 || id === 4)) hero.visible = false;
      else hero.visible = true;
      this.motes.material.color.set(worlds[id].color);
      this.motes.position.y = ((t * 0.65) % 4) - 2;
      if (this.opts.motion && S.road.arrive > 0) {
        cam.position.y += S.road.arrive ** 2 * 3;
        cam.lookAt(p.x, 1.46 + player.y * 0.51, p.z - 2.4);
      }
    } else this.motes.material.color.set(0xfffec8);
    this.space.update(t, cam.position, S);
    cam.updateMatrixWorld();
    if (p.area === "home" && S.ball) {
      const b = this.space.ball;
      b.position.copy(S.ball);
      b.rotation.z = -S.ball.x * 2.1;
    }
    if (p.area === "town") {
      this.motes.position.set(
        sin(t * 0.23) * 1.197,
        0.943 * sin(t * 0.623),
        cos(t * 0.118),
      );
      this.npcs.forEach((m, i) => {
        const q = S.nearby[i];
        m.position.set(q.x, 0, q.z);
        m.rotation.y = q.face;
        m.userData.animate(t + i, q.speed, 0, 0);
      });
      this.tokens.forEach((m, i) => {
        m.visible = !p.coins.includes(i);
        m.rotation.y = t * 2.397 + i;
        m.position.y = 0.653 + 0.122 * sin(3 * t + i);
      });
      this.space.treasure.forEach(
        (o, i) => (o.visible = !p.chests.includes(i)),
      );
      this.rings.forEach((o, i) => {
        o.visible = trial?.id === 1 && i === trial.step;
        if (o.visible) o.lookAt(p.x, o.position.y, p.z);
      });
      this.enemies.forEach((o, i) => {
        o.visible = trial?.id === 2 && trial.hp[i] > 0;
        if (o.visible) {
          o.position.y = 1.118 + 0.214 * sin(3 * t + i);
          o.lookAt(p.x, o.position.y, p.z);
          o.scale.setScalar(trial.hp[i] > 1 ? 1 : 0.795);
        }
      });
      this.danger.visible = trial?.id === 2 && !!trial.mark;
      if (this.danger.visible) {
        const { x, z, ttl } = trial.mark;
        this.danger.position.set(x, 0, z);
        this.disc.material.opacity = 0.222 + 0.512 * (1 - ttl / 1.57);
      }
    }
    for (let q of [...this.pulses]) {
      const k = (performance.now() - q.at) / (q.shot ? 157 : 466);
      if (k >= 1) {
        free(q.b);
        this.pulses.splice(this.pulses.indexOf(q), 1);
        continue;
      }
      if (!q.shot) {
        q.b.scale.setScalar((0.291 + 1.176 * k) * q.size);
        q.b.position.y += 0.01;
      }
    }
    this.r.render(this.scene, cam);
  }
  project(x, y, z) {
    v.set(x, y, z).project(this.cam);
    return {
      x: (v.x * 0.5 + 0.5) * innerWidth,
      y: (0.5 - v.y * 0.5) * innerHeight,
      visible:
        v.z < 1 && v.z > -1 && Math.abs(v.x) < 0.965 && Math.abs(v.y) < 0.955,
    };
  }
}
