import {
  creatures,
  ranks,
  chapters,
  rank,
  level,
  neighbors,
  perks,
  controls,
} from "./data.js";
import { ic, button, face } from "./icons.js";
export function card(i, found = true) {
  const [name] = creatures[i];
  return `<div class="crop"><img src="art/criaturas.webp" style="left:${[-1.32, -102.7, -205.2][i % 3]}%;top:${i < 3 ? -145.7 : -220.2}%;height:${i < 3 ? 372 : 331}%" alt="${name}"></div>${found ? "" : '<span class="lock">Pista</span>'}`;
}
export function cardInfo(i, p, unlock = false) {
  const [name, type, habitat, power, lore, how] = creatures[i];
  return `<div class="unit"><div class="card">${card(i)}</div><div><span class="eyebrow">${habitat} · ${type}</span><h3>${power}</h3><p>${lore}</p><p class="power"><b>${p?.cards.includes(i) ? "Efecto activo" : "Al conseguirla"}</b> · ${perks[i]}</p><div class="detail">${p?.cards.includes(i) ? "✓ Carta en tu colección" : how}</div></div></div><div class="actions">${button(unlock ? "resume" : "book", "Volver " + (unlock ? "al juego" : "al códice"), "back", "btn gold")}</div>`;
}
export function book(p, section = 0, page = 0) {
  let tabs = ["Criaturas", "Rangos", "Temporadas"]
    .map((name, i) =>
      button("book:" + i, name, "", "slim " + (section === i ? "on" : "")),
    )
    .join("");
  let a = `<div class="tabs">${tabs}</div>`;
  if (!section)
    return (
      a +
      `<div class="grid">${creatures.map(([name], i) => `<button class="card" aria-label="${name}" data-act="card:${i}">${card(i, !p || p.cards.includes(i))}</button>`).join("")}</div><button class="slot goldpaw" data-act="companion">${face("sol")}<span>Solovino · Huella de oro<small>${p?.paw ? "✓ Carta especial activa" : "Carta especial de la Tierra"}</small></span>${ic("paw")}</button><p class="muted">${p ? `${p.cards.length + Number(!!p.paw)} de 7 cartas encontradas. ` : ""}Al conseguir una carta se activa su poder. Tócala para ver la pista.</p>`
    );
  if (section === 1)
    return (
      a +
      `<div class="ranklist">${ranks.map((rankdata, i) => `<div class="${p && rank(p) === rankdata ? "active" : ""}"><span class="crop"><img alt="${rankdata[0]} · ${rankdata[1]}, niveles ${rankdata[2]} a ${rankdata[3]}" src="art/rangos.webp" style="left:${[-9.8, -109, -209][i % 3]}%;top:${[-85.5, -184.6, -225][Math.floor(i / 3)]}%;height:${i < 6 ? 438 : 341}%"></span></div>`).join("")}</div><p class="detail">${p ? `Tu rango es ${rank(p)[0]} · ${rank(p)[1]}. Nivel ${level(p)}. ` : ""}Cada 100 XP subes un nivel. Gana experiencia completando misiones, combates y repartos.</p>`
    );
  const [name, entries] = chapters[page];
  return (
    a +
    `<div class="tabs">${chapters.map((_, i) => button("chapter:" + i, "T" + (i + 1), "", "slim " + (page === i ? "on" : ""))).join("")}</div><div class="bookPage"><h3>${name}</h3>${entries
      .split("|")
      .map(
        (s, i) =>
          `<div class="codeLine"><span>${page + 1}.${i + 1}</span>${s}${page < 3 || (page === 3 && i < 9) ? " · Jugable" : ""}</div>`,
      )
      .join(
        "",
      )}</div><p class="muted">Historia hasta la 4.9: explora Lumaria, Drakoria, Astralyon, Cryonix y Aquarion. Ignathor y Nullex siguen disponibles como expediciones Eco. Las etapas posteriores están previstas.</p>`
  );
}
export function map(p, g) {
  const h = p.area === "home",
    k = h ? 2.77 : 1;
  const spot = (x, z, txt, col, r = 2) =>
    `<g transform="translate(${x * k} ${z * k})"><circle r="${r}" fill="${col}" stroke="#ffe7ab" stroke-width=".25"/><text text-anchor="middle" fill="white" y="-2.4" font-size="2.1" stroke="#0a1d38" paint-order="stroke" stroke-width=".65">${txt}</text></g>`;
  let shapes = h
    ? spot(0, -5.1, "Salida", "#248f90") +
      spot(-4.91, 2.58, "Cama", "#384783") +
      spot(4.4, -4.67, "Cocina", "#b37730") +
      spot(-4.3, -4.4, "Sala", "#573398")
    : `<path d="M0 -24V24M-24 0H24" stroke="#d5b980" stroke-width="4"/><circle r="7.5" fill="#c6a682"/>${g.solid
        .filter((o) => o.tall)
        .map(
          (o) =>
            `<rect x="${o.x - o.w}" y="${o.z - o.d}" rx=".5" width="${o.w * 2}" height="${o.d * 2}" fill="#704747" stroke="#ffb07d" stroke-width=".2"/>`,
        )
        .join(
          "",
        )}${spot(0, 0, "Fuente", "#317ebb")}${spot(0, 18, "Casa", "#c0793a")}${spot(-14, 2.4, "Mercado", "#c7783d", 1.1)}${spot(-18, -19, "Molino", "#5376a3")}${neighbors.map((n, i) => spot(n.x, n.z, n.name, p.done.includes(i) ? "#28976a" : "#9348d1", 1.4)).join("")}`;
  return `<div class="mapbox"><svg viewBox="-26 -26 52 52" aria-label="Mapa de ${h ? "tu casa" : "Lumaria"}"><rect x="-25" y="-25" width="50" height="50" rx="3" fill="${h ? "#7e5337" : "#40765e"}" stroke="#d5bc7f" stroke-width=".35"/>${shapes}<path d="M0 -1.83 1.27 1.5 0 1 -.127 1 -1.27 1.5Z" fill="#fff950" stroke="#09214d" stroke-width=".32" transform="translate(${p.x * k} ${p.z * k}) rotate(${(-p.yaw * 180) / Math.PI})"/></svg><div><h3>${h ? "Casa del guardián" : "Lumaria"}</h3><p>La flecha amarilla eres tú. Mira hacia arriba para ir al norte.</p><p class="muted">Elige a quién seguir. La patita de Solovino orienta tu cámara.</p><div class="stack">${neighbors.map((n, i) => button("track:" + i, n.name, p.done.includes(i) ? "check" : "compass", "slim")).join("")}</div></div></div>`;
}
export function quests(p) {
  return `<h3>El reloj de las 7:07</h3><p>Descubre por qué los relojes dejaron de avanzar. Encuentra a los tres vecinos y reúne sus pistas en el orden que quieras.</p><div class="stack">${neighbors.map((n, i) => `<button class="slot" data-act="track:${i}">${face(n.face)}<span>${n.name}<small>${p.done.includes(i) ? n.clue : n.task}</small></span>${ic(p.done.includes(i) ? "check" : "compass")}</button>`).join("")}</div><div class="actions">${button("map", "Mapa", "map")}${button("book", "Códice", "book")}</div><p class="muted">${p.paw ? "✓ Huella de oro · Solovino se llevó la pelota a su tapete." : "Opcional · ¿Qué hará Solovino si le lanzas la pelota que está en la sala?"}</p>`;
}
export function help(index) {
  return `<div class="tabs">${["Teclado", "Xbox", "Táctil"].map((s, i) => button("help:" + i, s, "", "slim " + (i === index ? "on" : ""))).join("")}</div>${controls.map((a) => `<div class="row"><span>${a[0]}</span><span class="detail">${a[index + 1]}</span></div>`).join("")}<p class="muted">${["También puedes usar los números 1, 2 y 3 en el reto de Lía.", "Conecta un mando al dispositivo y pulsa un botón. Usa la cruceta en los menús y A para elegir. El botón Xbox lo gestiona tu sistema.", "Arrastra en el lado derecho de la pantalla para girar la cámara. En horizontal hay más espacio."][index]}</p>`;
}
