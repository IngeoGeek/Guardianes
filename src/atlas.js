import {
  cityLimit,
  destinations,
  portalSquare,
  portalSites,
  labDoor,
  shops,
  roads,
} from "./metropolis.js";
import {
  worlds,
  endings,
  epilogue,
  realmId,
  isRealm,
  isOpen,
  cores,
  portal,
  storeDoor,
  parking,
  vehicleNames,
  cargoStops,
  shopItems,
  quests,
  animals,
  glyphs,
  codes,
  challenges,
} from "./realms.js";
import { button as b, ic, face } from "./icons.js";
export const landmark = (id, extra = "") =>
  `<span class="landscape ${id ? "" : "earth"} ${extra}" style="background-position:${id ? ((id - 1) % 3) * 50 : 38}% ${id > 3 ? 100 : id ? 0 : 66}%"></span>`;
export function atlas(p, busy = false, free = true) {
  const n = cores(p);
  return `<div class="worldgrid">${worlds
    .map((w, i) => {
      const locked = !isOpen(p, i),
        done = n > i;
      const link = !p ? "" : i === 0 && !p.end ? "town" : "travel:" + i;
      return `<button class="worldCard ${locked ? "locked" : ""}" style="--accent:${w.color}" ${!p || busy || locked ? "disabled" : 'data-act="' + link + '"'}>${landmark(i)}<span class="ordinal">${done ? "✓" : "0" + (i + 1)}</span><span class="landTitle">${w.name}<small>${locked ? "Vence a " + worlds[i - 1].boss : done ? "Núcleo restaurado" : i === 0 && !p?.end ? "Lumaria" : w.boss}</small></span></button>`;
    })
    .join("")}<div class="total"><strong>${n} / 7</strong>Núcleos</div></div>
 <p class="detail">${busy ? "Termina la prueba o sal de ella desde Pausa para viajar." : !p ? "Tu aventura comienza en la Tierra. Cada jefe derrotado abre una dimensión. El progreso se guarda por partida." : !p.end ? "Busca las tres pistas en Lumaria para encontrar el meteorito." : n === 7 ? "Ya puedes volver a cualquiera de los siete mundos." : "En Lumaria están los siete portales. Tu próximo rival es " + worlds[n].boss + "."}</p>
 <div class="actions">${p ? (busy ? "" : b("town", "Lumaria", "home")) + b("resume", "Volver", "back", "btn gold") : b("back", "Inicio", "back") + (free ? b("skipNew", "Empezar en el meteorito", "play", "btn gold") : b("slots", "Partidas", "file"))}</div>
 ${!p && free ? '<p class="muted">El inicio en el meteorito usa una casilla libre y omite las tres pistas iniciales.</p>' : ""}`;
}
export function route(g) {
  const { p, road: r } = g,
    { id, j, q } = r;
  const count = j.animals.length;
  const info = r.active
    ? q
      ? `<h3>${q.version} · ${q.label}</h3><p>${q.kind === "catch" ? "Rescata a las criaturas con los Nexorbs. La huella siempre busca la más cercana." : q.kind === "ride" ? challenges[id] : q.kind === "boss" ? "Libera a " + worlds[id].boss + " y recupera el minuto que falta." : q.action + ". Sigue el marcador dorado."}</p>`
      : "<h3>Dimensión restaurada</h3><p>Usa el atlas para continuar tu viaje.</p>"
    : j.homecoming
      ? "<h3>Epílogo · 5.10</h3><p>"+(epilogue[j.post]?.name||"Las tres misiones posteriores están completas.")+"</p>"+b("epilogue","Ver finales y Nueva Partida+","star")
      : j.progress[0] >= 6 && j.progress[0] < 8
      ? "<h3>1.8 · Laboratorio secreto</h3><p>Solovino ha detectado una señal en el distrito industrial, en el extremo noreste. Sigue sus huellas hasta la puerta. Invoca a Kronex para desbloquear Drakoria.</p>"
      : "<h3>El minuto perdido</h3><p>El portal del meteorito está junto a la torre. Los siete portales principales están en la plaza del noroeste. Solo se abren al derrotar al jefe anterior.</p>";
  return `${info}<div class="actions">${b("pawguide", "Seguir a Solovino", "paw", "btn gold")}${b("atlas", "Dimensiones", "compass")}</div>
 <div class="row">Núcleos <b>${j.cores} / 7</b></div><div class="row">Rescates <b>${count} / 10</b></div>
 ${count ? '<p class="muted">' + j.animals.map((a) => animals[a].name).join(" · ") + "</p>" : ""}
 <div class="trailList">${quests[id].map((s, i) => `<div class="codeLine ${r.stage === i ? "live" : ""}"><span>${s.version}</span> ${s.label} ${i < r.stage ? "✓" : ""}</div>`).join("")}</div>
 ${
   j.cores
     ? "<h3>Recuerdos de los núcleos</h3>" +
       worlds
         .slice(0, j.cores)
         .map((w) => `<p><b>${w.name}</b> · ${w.memory}</p>`)
         .join("")
     : ""
 }`;
}
export function localMap(g) {
  let { road: r, p } = g,
    id = r.id,
    shop = p.area === "shop",
    region = r.active,
    scale = shop ? 2.95 : region ? 1.18 : 26/cityLimit;
  let spots = shop
    ? [
        [0, -3, "Mostrador"],
        [0, 4.65, "Calle"],
      ]
    : region
      ? [r.target]
      : [
          [0, 17, "Centro"],
          [...portalSquare, "7 PORTALES"],
          ...destinations.slice(1).map(s=>[...s.pos,s.name.replace("Distrito ","").replace("Barrio del ","").replace("Parque ","").replace("Bosque de ","")]),
          ...(r.j.progress[0] >= 6 ? [[...labDoor, "Laboratorio"]] : []),
          ...(r.drive ? [[...cargoStops[r.j.delivered % cargoStops.length], "Entrega"]] : []),
        ];
  let map = `<svg viewBox="-28 -28 56 56"><rect x="-27" y="-27" width="54" height="54" rx="3" fill="#294452" stroke="#c89460" stroke-width=".23"/>
 ${!shop && !region ? '<g fill="none" stroke="#879db0">' + roads.map((a) => '<path d="M' + a * scale + " -26V26M-26 " + a * scale + 'H26" stroke-width=".85"/>').join("") + "</g>" : ""}
 ${g.solid
   .filter((o) => o.tall)
   .map(
     (o) =>
       `<rect x="${(o.x - o.w) * scale}" y="${(o.z - o.d) * scale}" width="${o.w * 2 * scale}" height="${o.d * 2 * scale}" fill="#90a0a9"/>`,
   )
   .join("")}
 ${spots.map(([x, z, label], i) => `<g transform="translate(${x * scale} ${z * scale})"><circle r=".78" fill="#ffb548"/><text stroke="#1c2430" paint-order="stroke" fill="#fff4c9" font-size="${region ? 2.18 : 1.68}" y="-1.24" stroke-width=".6" text-anchor="middle" x="${region ? Math.max(-10, Math.min(10, (-x * scale) / 2)) : 0}">${label}</text></g>`).join("")}
 <path d="M0 -2.1L1.7 1.8 0 1.2 -1.7 1.8Z" fill="#f9fc58" stroke="#131c36" stroke-width=".4" transform="translate(${p.x * scale} ${p.z * scale}) rotate(${(-p.yaw * 180) / Math.PI})"/></svg>`;
  return `<div class="mapbox ${!shop&&!region?"metroMap":""}">${map}<div><h3>${shop ? "Tienda" : region ? (p.area === "lab" ? "Laboratorio secreto" : worlds[id].region) : "Lumaria · Tierra"}</h3><p class="detail">${shop ? "Ve al mostrador para comprar. También puedes volver directamente a la calle." : region ? "Tu objetivo es " + r.target[2] + ". La flecha amarilla eres tú." : "510 × 510 m · 5,09× la ciudad anterior. Elige un destino y avanza siguiendo a Solovino."}</p><div class="stack">
 ${!shop && !region && r.j.homecoming && r.j.post<epilogue.length ? b("postguide","Misión del epílogo","paw","btn gold") : ""}
 ${!shop && !region && !g.trial ? (r.drive ? b("delivery", "Siguiente entrega", "paw") : "")+'<h4>Barrios de Lumaria</h4>'+destinations.map((d,i)=>b("district:"+i,d.name,"compass","slim")).join("")+'<h4>Centro y misiones</h4>'+["Mercado", "Moto", "Carro", "Meteorito", "Casa", "Siete portales", "Cafetería", "Taller", "Botica", ...(r.j.progress[0] >= 6 ? ["Laboratorio secreto"] : [])].map((label,i)=>b("locate:"+i,label,"compass","slim")).join("")+'<h4>Nuevas tiendas</h4>'+shops.slice(4).map((s,i)=>b("locateshop:"+(i+4),s.name,"coin","slim")).join("") : ""}
 ${shop ? b("exitshop","Salir a la calle","back","btn gold") : ""}${region ? b("pawguide", "Guíame", "paw") : ""}${b("atlas", "Dimensiones", "star", "btn gold")}</div></div></div>`;
}
export function shopMenu(p, feedback = "") {
  const j = p.journey;
  return `<p>Saldo · <b>${p.money} Elyx</b></p>${feedback ? '<p class="purchase" role="status">' + feedback + "</p>" : ""}<div class="stack">${shopItems.map(([name, cost, description], i) => (!shops[j.shopIndex ?? 0].stock.includes(i) ? "" : `<button data-act="buyitem:${i}" class="slot"><span>${name}<small>${description}</small></span><b>${(i === 2 && j.amber) || (i === 3 && j.paint) || (i === 5 && j.engine) || (i === 6 && j.repair) ? "✓" : cost}</b>${ic("coin")}</button>`)).join("")}</div><p class="muted">Gana Elyx entregando paquetes y completando misiones.</p><div class="actions">${b("resume", "Seguir en la tienda", "back")+b("exitshop","Salir a la calle","right","btn gold")}</div>`;
}
export function briefing(r) {
  const kind = r.q.kind;
  const intro = {
    fight:
      "Mantén pulsado el rayo, J o RT. Cada cinco aciertos puedes usar Descarga con el botón dorado, F o A. Sal del rojo y salta cuando aparezca «¡Salta YA!».",
    lock: "Activa los tres pedestales en el orden que muestra la inscripción. Solovino puede guiarte con la huella.",
    dragon:
      "Pulsa el rayo, J o RT tres veces para romper las cadenas de Flaryx.",
    ride:
      challenges[r.id] +
      " Muévete hacia delante. La cámara te orientará en cada giro.",
    raid: "Defiende la forja contra tres ecos sucesivos: Kronex, Glacior y Zarkhion. Mantén RT o J, esquiva y descarga al llenar el medidor.",
    king: "En la orden que recibió Kronex hay una marca de siete puntas y una corona. ¿Qué prueba identifica al responsable?",
  };
  return `<p>${kind === "boss" && r.id === 0 ? "El sello activa a Kronex. Solo aparecerá cuando lo invoques. " + intro.fight : kind === "ride" && r.q.version === "3.3" ? "Pilota la nave por los aros orbitales. Avanza y gira con los controles de movimiento." : kind === "ride" && r.id === 4 ? "Pilota el submarino entre las burbujas. Cada burbuja recarga el oxígeno." : intro[kind] || intro.fight}</p>
 ${kind === "lock" ? "<h3>" + codes[r.id].map((i) => glyphs[i]).join(" → ") + "</h3>" : ""}
 ${kind === "knight" ? '<p class="muted">Vence a siete caballeros seguidos. Si pierdes puedes volver a intentarlo.</p>' : ""}
 <div class="actions">${kind === "king" ? b("judge:0", "La huella") + b("judge:1", "El sello real", "", "btn gold") : b("resume", "Más tarde") + b("challenge", kind === "boss" && r.id === 0 ? "Invocar a Kronex" : "Empezar", "play", "btn gold")}</div>`;
}

export function equipment(p) {
  const j = p.journey;
  return (
    '<p class="muted">' +
    [
      j.orbs ? "Nexorbs × " + (10 - j.animals.length) : "",
      j.evolved ? "Flaryx evolucionado" : "",
      j.sword ? "Espada del alba" : "",
      j.amber ? "Amuleto de ámbar" : "",
      j.paint ? "Pintura de aurora" : "",
      j.guild ? "Sello del gremio" : "",
      j.ship >= 0 ? "Nave " + ["Exploradora", "Aurora", "Solaris"][j.ship] : "",
      j.engine ? "Motor Nova" : "",
      j.armor ? "Armadura mítica · daño reducido" : "",
      j.fusion===0 ? "Fusión · Tormenta ígnea" : j.fusion===1 ? "Fusión · Marea cristalina" : "",
      j.noxuFinal ? "Noxu celestial · descarga +7" : "",
      j.cycle ? "Nueva Partida+ · Ciclo "+j.cycle : "",
      "Entregas en Lumaria · " + j.delivered,
    ]
      .filter(Boolean)
      .join(" · ") +
    '</p><div class="actions">' +
    b("atlas", "Dimensiones", "star") +
    "</div>"
  );
}
export function chapter({ q, id, xp, money, won }) {
  const next = worlds[id + 1];
  const storyContinues=["4.9","5.4","5.9"].includes(q.version);
  const portalNext=["4.10","5.6"].includes(q.version);
  let actions = (won&&!storyContinues&&next)||portalNext
    ? b("resume","Explorar")+b("visitportals","Ir a los siete portales","compass","btn gold")
    : b("resume","Explorar")+b("pawguide",q.version==="5.9"?"Elegir el destino":"Seguir la pista","paw","btn gold");
  return `<p>${q.story}</p><div class="row rewards">+${xp} XP ${money ? " · +" + money + " Elyx" : ""} ${won ? "<b>◆ " + (id + 1) + " / 7</b>" : ""}</div>
 ${won && next ? '<div class="discovery">' + landmark(id + 1) + '<span class="landTitle">' + next.name + "<small>Nueva dimensión desbloqueada</small></span></div>" : ""}
 ${q.version === "4.9" ? '<p class="muted">Antes de partir, descubre el origen de Noxu.</p>' : ""}
 ${q.kind === "king" ? '<p class="muted">Vence a Vorthak para seguir la pista hacia Astralyon.</p>' : ""}
 <div class="actions">${actions}</div>`;
}

export function companion(p) {
  return `<div class="speaker">${face("sol")}<div><span class="eyebrow">Compañero · Lealtad</span><strong>Huella de oro</strong><p>En una ciudad de mil olores, Solovino siempre reconoce el camino de vuelta. Su tesoro es una pelota que guarda en el tapete.</p></div></div>
 <p class="power">Cuando pierdes la última vida en combate, te devuelve 30 de salud. Una vez por batalla.</p>
 <p class="detail">${p?.paw ? "✓ Carta activa" : "Lánzale la pelota en la sala de casa y espera a que la lleve al tapete."}</p><div class="actions">${b("book", "Volver al códice", "back", "btn gold")}</div>`;
}
