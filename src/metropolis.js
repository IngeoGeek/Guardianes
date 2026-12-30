// Shared map & traffic simulation. Five times the old accessible surface.
export const cityLimit = 255;
export const formerLimit = 113;
export const portalSquare = [-33, -79];
export const labDoor = [246, -241];
export const shops = [
  { name: "Mercado Elyx", pos: [9.5, 7.5], stock: [0, 1, 2, 3], icon: "coin" },
  { name: "Cafetería Aurora", pos: [-72, 67], stock: [0, 1, 4], icon: "coin" },
  { name: "Taller Nova", pos: [77, 67], stock: [3, 5, 6], icon: "gear" },
  { name: "Botica Estelar", pos: [-76, -67], stock: [1, 2, 4], icon: "heart" },
  { name: "Galería Zenith", pos: [151, -155], stock: [2, 3, 5, 6], icon: "gear" },
  { name: "Mercado Mirador", pos: [-151, 155], stock: [0, 1, 4], icon: "coin" },
  { name: "Puerto Elyx", pos: [151, 203], stock: [1, 3, 4, 5], icon: "coin" },
  { name: "Café del Viento", pos: [-201, -155], stock: [0, 1, 4], icon: "heart" },
];
// The historic market faces north; the seven newer shops face south.
export function shopExit(index) {
  const i=shops[index]?index:0;
  const [x,z]=shops[i].pos;
  return {x,z:z+(i===0?-2.8:2.8),yaw:i===0?0:Math.PI};
}
export const portalSites = Array.from({ length: 7 }, (_, i) => {
  const a = Math.PI + (i - 3) * 0.36;
  return [
    portalSquare[0] + 13 * Math.sin(a),
    portalSquare[1] + 13 * Math.cos(a),
  ];
});
export const innerRoads = [-96,-60,0,60,96];
export const roads = [-228,-180,-132,...innerRoads,132,180,228];
export const destinations = [
  {name:'Avenida del Reloj',pos:[0,29],info:'Centro y comercios'},
  {name:'Distrito Zenith',pos:[132,-157],info:'Rascacielos y galería'},
  {name:'Parque Mirador',pos:[-180,155],info:'Jardines y mirador'},
  {name:'Puerto Elyx',pos:[132,203],info:'Zona portuaria y mercado'},
  {name:'Barrio del Viento',pos:[-204,-180],info:'Viviendas y cafetería'},
  {name:'Estación Nova',pos:[204,180],info:'Terminal y plataforma'},
  {name:'Bosque de Aurora',pos:[-228,198],info:'Paseo arbolado'}
];
export const hubs = [
  [-96, -96],
  [-60, -60],
  [60, -60],
  [96, -96],
  [-96, 96],
  [-60, 60],
  [60, 60],
  [96, 96],
];
// Two-phase signal cycle shared by moving road users and the lights.
export function signal(t, x, z, axis) {
  const phase = (((t + (Math.abs(x + z) % 20) * 0.25) % 20) + 20) % 20;
  if (axis === 0) return phase < 8 ? "green" : phase < 10 ? "amber" : "red";
  return phase >= 10 && phase < 18 ? "green" : phase >= 18 ? "amber" : "red";
}
// A fixed set of one-way lane routes. Intersections and lane spacing are the
// same for both the view and the simulation; red-light queues use stop lines.
const laneSpecs = [];
for (const axis of [0, 1])
  for (const line of roads.filter(n=>n!==0)) {
    for (const direction of [-1, 1]) laneSpecs.push({ axis, line, direction });
  }
for (const direction of [-1, 1])
  for (const axis of [0, 1]) {
    for (const side of [-1, 1])
      laneSpecs.push({ axis, line: 0, direction, side });
  }
const wrap = (s, L) => ((s % L) + L) % L;
export function makeTraffic() {
  const cars = [];
  laneSpecs.forEach((lane, i) => {
    const lo = lane.side === 1 ? 34 : -252,
      hi = lane.side === -1 ? -34 : 252,
      len = hi - lo;
    const count=lane.side?5:10;
    for (let n = 0; n < count; n++) {
      const d = lane.direction,
        s = wrap(i * 23 + (n * len) / count, len);
      cars.push({
        id: cars.length,
        lane: i,
        s,
        lo,
        hi,
        len,
        axis: lane.axis,
        line: lane.line,
        d,
        side: lane.side,
        speed: 0,
        cruise: 6.8 + ((i + n) % 5) * 0.42,
        moto: (i + n) % 3 === 0,
        paint: (i + n) % 4,
      });
    }
  });
  return cars;
}
export function trafficPosition(c) {
  const v = c.d === 1 ? c.lo + c.s : c.hi - c.s,
    side = c.line + c.d * (c.axis === 0 ? 1.85 : -1.85);
  return c.axis === 0 ? [v, side] : [side, v];
}
export function tickTraffic(cars, t, dt, p) {
  // front-to-back doesn't matter: decisions use previous-frame positions.
  const snapshot = cars.map((c) => c.s);
  const laneMap=new Map();cars.forEach((c,i)=>{if(!laneMap.has(c.lane))laneMap.set(c.lane,[]);laneMap.get(c.lane).push(i)});
  cars.forEach((c, i) => {
    let v = c.d === 1 ? c.lo + c.s : c.hi - c.s,
      limit = c.cruise;
    // Cars stop at intersections. Ones which crossed the stop line clear it.
    for (const cross of roads) {
      if (cross <= c.lo + 3 || cross >= c.hi - 3) continue;
      // At x/z=0 the arterial is broken around old town; outer ring still crosses.
      const delta = (cross - v) * c.d - 5.15;
      if (
        delta >= -0.17 &&
        delta < 20 &&
        signal(
          t,
          c.axis === 0 ? cross : c.line,
          c.axis === 0 ? c.line : cross,
          c.axis,
        ) !== "green"
      )
        limit = Math.min(limit, Math.max(0, (delta - 0.08) * 2.1));
    }
    for (let k of laneMap.get(c.lane))
      if (k !== i) {
        const gap = wrap(snapshot[k] - snapshot[i], c.len);
        if (gap < 15) limit = Math.min(limit, Math.max(0, (gap - 4.1) * 1.65));
      }
    if (p) {
      const [x, z] = trafficPosition(c);
      const ahead = (c.axis === 0 ? p.x - x : p.z - z) * c.d;
      const lateral = Math.abs(c.axis === 0 ? p.z - z : p.x - x);
      if (ahead >= -1 && ahead < 10 && lateral < 1.55)
        limit = Math.min(limit, Math.max(0, (ahead - 2.6) * 2));
    }
    c.speed = Math.min(limit, c.speed + dt * 4.2);
    c.s = wrap(c.s + c.speed * dt, c.len);
  });
}
export function districtName(x, z) {
  if (Math.max(Math.abs(x), Math.abs(z)) < 38) return "Centro del Reloj";
  if(Math.max(Math.abs(x),Math.abs(z))>119){
    if(z<-116&&x>210)return "Distrito industrial";
    if(z<-116&&x>0)return "Distrito Zenith";
    if(z<-116)return "Barrio del Viento";
    if(z>116&&x>185)return "Estación Nova";
    if(z>116&&x>0)return "Puerto Elyx";
    if(z>116&&x<-205)return "Bosque de Aurora";
    if(z>116)return "Parque Mirador";
    return x<0?"Paseo del oeste":"Avenida del este"
  }
  if (z < -56 && x < 0) return "Distrito de los portales";
  if (z < -56) return "Distrito industrial";
  if (z > 56 && x < 0) return "Barrio Aurora";
  if (z > 56) return "Barrio Nova";
  return x < 0 ? "Paseo del oeste" : "Avenida del este";
}
export function walkPath(i,t){
  const axis=i%2,lines=roads.filter(n=>n!==0),line=lines[Math.floor(i/2)%lines.length];
  const segment=Math.floor(i/(2*lines.length))%(roads.length-1),side=Math.floor(i/4)%2?1:-1;
  const lo=roads[segment],hi=roads[segment+1],length=hi-lo-13;
  const progress=wrap(t*(1.08+(i%4)*.11)+i*7.9,2*length);
  const dir=progress<length?1:-1,v=lo+6.5+(dir===1?progress:2*length-progress);
  return axis===0?[v,line+side*5.0,dir*Math.PI/2]:[line+side*5.0,v,dir===1?0:Math.PI]
}
