import { isOpen } from "./realms.js";
import {
  portalSquare,
  portalSites,
  labDoor,
  shops,
  districtName,
  destinations,
} from "./metropolis.js";
import {
  heroes,
  hair,
  colors,
  defaults,
  neighbors,
  creatures,
  perks,
  newHero,
  fresh,
  newPlus,
  level,
  rank,
  hoops,
  chests,
  coins,
} from "./data.js";
import { Game, clamp, dist } from "./game.js";
import { ic, button as btn, orb, face } from "./icons.js";
import * as guide from "./guide.js";
import * as atlasUI from "./atlas.js";
import {
  storeDoor,
  portal,
  place,
  worlds,
  endings,
  epilogue,
  cores,
  vehicleNames,
} from "./realms.js";
let quickStart = false;
import { effect, audioStart, battle } from "./sound.js";

const $ = (id) => document.getElementById(id),
  cover = $("cover"),
  hud = $("hud"),
  layer = $("overlay"),
  canvas = $("game");
const storeKey = "guardianes.1.",
  key = (i) => storeKey + "save." + i;
function get(k, def = null) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? def;
  } catch {
    return def;
  }
}
function put(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
let opts = {
  ...defaults,
  motion: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  ...get(storeKey + "opts", {}),
};
let slots = [0, 1, 2, 3, 4].map((i) => get(key(i))),
  idx = 0,
  mode = "title",
  draft,
  game,
  view,
  loading,
  dirty = true,
  deferInstall,
  gamepad = false,
  notice,
  cacheKey = "",
  currentFrame = 0;
let flashTimer,
  seq,
  sessionTime = 0,
  sceneTime = 0;
const coarse =
  matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0;
const playing = () => mode === "world";
const current = () => game?.p;
function syncOptions() {
  document.body.classList.toggle("still", !opts.motion);
  document.body.classList.toggle(
    "mobile",
    opts.touch === "on" || (opts.touch === "auto" && coarse),
  );
  $("tools").innerHTML =
    orb(
      "sound",
      opts.music ? "Silenciar música" : "Activar música",
      opts.music ? "speaker" : "muted",
    ) +
    orb("full", "Pantalla completa", "full") +
    orb("settings", "Configuración", "gear");
  const install = document.querySelector(".install");
  install.innerHTML = ic("download") + "Instalar";
  install.hidden =
    matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  put(storeKey + "opts", opts);
  view?.resize();
  dirty = true;
}
function toast(s) {
  clearTimeout(notice);
  $("toast").innerHTML = s;
  $("toast").hidden = false;
  notice = setTimeout(() => ($("toast").hidden = true), 2450);
}
function save() {
  if (!game) return;
  const p = current();
  p.saved = Date.now();
  slots[idx] = p;
  if (!put(key(idx), p) && !game.warned) {
    game.warned = true;
    toast("Sin espacio para guardar. La partida durará solo esta sesión.");
  }
}
function title() {
  if (game) save();
  game = null;
  mode = "title";
  canvas.hidden = true;
  cover.hidden = false;
  hud.hidden = layer.hidden = $("film").hidden = $("toast").hidden = true;
  layer.innerHTML = "";
  cover.inert = false;
  reset();
  let last = slots.some(Boolean);
  $("menu").innerHTML =
    btn(
      last ? "continue" : "new",
      last ? "Continuar" : "Nueva partida",
      "play",
      "mainplay",
    ) +
    `<div class="bar">${btn("slots", "Partidas", "file", "soft")}${btn("book", "Códice", "book", "soft")}</div>`;
  syncOptions();
}
function panel(
  id,
  title,
  html,
  { wide = false, close = "back", type = "", tag = "" } = {},
) {
  const last =
    mode === id && document.activeElement?.closest("#overlay")
      ? document.activeElement.dataset.act
      : "";
  mode = id;
  reset();
  clearTimeout(flashTimer);
  cover.inert = true;
  hud.hidden = true;
  layer.hidden = false;
  layer.className = type;
  layer.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${title || "Diálogo"}" class="${type === "talk" ? "dialog" : "sheet"} ${wide ? "wide" : ""}">${close ? '<div class="close">' + orb(close, "Volver", "x") + "</div>" : ""}${tag ? '<span class="eyebrow">' + tag + "</span>" : ""}${title ? "<h2>" + title + "</h2>" : ""}${html}</section>`;
  if (last) layer.querySelector(`[data-act="${last}"]`)?.focus();
  else {layer.firstElementChild.scrollTop=0;if(gamepad){(layer.querySelector("#primary")||layer.querySelector("button.gold:not(:disabled)")||layer.querySelector("button[data-act]:not([data-act=back]):not([data-act=resume]):not(:disabled)"))?.focus({preventScroll:true});}}
  dirty = true;
}
function resume() {
  if (!game) {
    title();
    return;
  }
  if (current().done.length === 3 && !current().end && !game.cinema) {
    film();
    return;
  }
  mode = "world";
  reset();
  canvas.hidden = false;
  layer.hidden = cover.hidden = true;
  layer.innerHTML = "";
  hud.hidden = false;
  cacheKey = "";
  dirty = true;
}
function close() {
  if (mode === "world") {
    pause();
    return;
  }
  if (mode === "title") return;
  if (mode === "film") {
    game.skipFilm();
    return;
  }
  if (
    mode === "opening" ||
    mode === "entering" ||
    mode === "win" ||
    mode === "ending" ||
    mode === "first"
  ) {
    act($("primary")?.dataset.act || "resume");
    return;
  }
  if (mode === "memory") return leaveTrial();
  if (mode === "create") return title();
  if (mode === "erase") return showSlots();
  if (mode === "card") return showBook();
  if (
    mode === "help" ||
    mode === "credits" ||
    mode === "install" ||
    mode === "settings"
  ) {
    if (mode === "help" || mode === "credits") return settings();
    if (game) return pause();
  }
  if (
    mode === "map" ||
    mode === "quests" ||
    mode === "bag" ||
    mode === "book" ||
    mode === "talk" ||
    mode === "pause" ||
    mode === "reward" ||
    mode === "failure"
  ) {
    resume();
    return;
  }
  game ? resume() : title();
}
function pause() {
  if (!game || mode === "film") return;
  save();
  panel(
    "pause",
    "Pausa",
    `<div class="stack">${btn("resume", "Seguir jugando", "play", "btn gold")}<div class="pair">${btn("map", "Mapa", "map")}${btn("bag", "Mochila", "bag")}${btn("quests", "Misiones", "compass")}${btn("book", "Códice", "book")}</div>${current().area==="shop"?btn("exitshop","Salir a la calle","back","btn gold"):""}${btn("atlas", "Dimensiones", "star")}${current().journey.homecoming ? btn("epilogue","Epílogo y Nueva Partida+","star") : ""}${btn("settings", "Configuración y controles", "gear")}${game.trial || game.road.play ? btn("abandon", "Salir de la prueba", "back") : ""}${btn("title", "Guardar e ir al inicio", "home")}</div>`,
    {
      tag: `${current().avatar.name} · ${place(current())} · Casilla ${idx + 1}`,
    },
  );
}
function showSlots() {
  canvas.hidden = true;
  cover.hidden = false;
  panel(
    "slots",
    "Mis partidas",
    `<div class="stack">${slots.map((p, i) => `<div class="vline"><button data-act="slot:${i}" class="slot"><b>${i + 1}</b><span>${p ? `${p.avatar.name} · Nivel ${level(p)}<small>${place(p) + " · " + cores(p) + "/7 núcleos"} · ${p.done.length}/3 pistas · ${Math.floor(p.time / 60)} min</small>` : "Nueva partida<small>Casilla libre</small>"}</span>${ic(p ? "play" : "plus")}</button>${p ? btn("delete:" + i, "Borrar casilla " + (i + 1), "trash", "round delete") : ""}</div>`).join("")}</div><p class="muted">El avance se guarda automáticamente en este navegador y dispositivo.</p>`,
  );
}
function settings() {
  const row = (title, k, text) =>
    `<div class="row"><span>${title}</span>${btn("toggle:" + k, text, "", "slim " + (opts[k] === true ? "on" : ""))}</div>`;
  panel(
    "settings",
    "Configuración",
    row("Música", "music", opts.music ? "Activa" : "Apagada") +
      row("Efectos de sonido", "fx", opts.fx ? "Activos" : "Apagados") +
      row(
        "Animaciones del menú",
        "motion",
        opts.motion ? "Activas" : "Reducidas",
      ) +
      row(
        "Gráficos",
        "quality",
        { auto: "Automático", low: "Ligero", high: "Alto" }[opts.quality],
      ) +
      row(
        "Botones táctiles",
        "touch",
        { auto: "Automáticos", on: "Visibles", off: "Ocultos" }[opts.touch],
      ) +
      row(
        "Cámara",
        "sens",
        opts.sens === 1 ? "Normal" : opts.sens > 1 ? "Rápida" : "Suave",
      ) +
      `<div class="actions">${btn("help", "Controles", "controller")}${btn("credits", "Créditos", "star")}</div>`,
  );
}
function showBook(s = 0, p = 0) {
  panel("book", "Códice del guardián", guide.book(current(), s, p), {
    wide: true,
  });
}
function showBag() {
  const p = current();
  panel(
    "bag",
    "Mochila",
    `<div class="row"><div class="vline">${face("alex")}<div>${p.avatar.name} · Nivel ${level(p)}<br><small>Rango ${rank(p)[0]} · ${rank(p)[1]}</small></div></div><strong>${p.xp % 100} / 100 XP</strong></div>
 <div class="bookPage"><div class="row">Salud <b>${p.hp} / 100</b></div><div class="row">Elyx <b>${p.money}</b></div><div class="row">Pan × ${p.food} · +${p.cards.includes(4) ? 60 : 40} de salud ${btn("eat", "Comer", "", "slim")}</div>
 <div class="row">Cartas <b>${p.cards.length + Number(!!p.paw)} / 7</b></div><div class="row">Cofres <b>${p.chests.length} / 3</b></div><div class="row">Núcleos <b>${cores(p)} / 7</b></div>${p.paw ? `<div class="row">Insignia <b>La huella de oro</b></div>` : ""}${p.record ? `<div class="row">Mejor carrera <b>${p.record.toFixed(1)} s</b></div>` : ""}</div>${atlasUI.equipment(p)}<div class="actions">${btn("book", "Códice", "book")}${btn("resume", "Volver", "back", "btn gold")}</div>`,
  );
}
async function renderer() {
  if (view) return true;
  if (!loading)
    loading = import("./view.js")
      .then(({ View }) => {
        view = new View(canvas, opts, () => {
          dirty = true;
        });
        return true;
      })
      .catch((e) => {
        console.error(e);
        panel(
          "error",
          "No se pudo iniciar el mundo",
          "<p>Comprueba que el navegador tiene WebGL 2 y la aceleración gráfica activada. Si estás sin conexión, vuelve a abrir el juego con internet una vez.</p>" +
            btn("reload", "Reintentar"),
        );
        loading = null;
        return false;
      });
  return loading;
}
async function create() {
  if (!view)
    panel(
      "loading",
      "Abriendo Lumaria…",
      "<p>Preparando a tu guardián y a Solovino.</p>",
      {
        close: false,
      },
    );
  if (
    !(await renderer()) ||
    (mode !== "loading" &&
      mode !== "create" &&
      mode !== "title" &&
      mode !== "slots" &&
      mode !== "atlas")
  )
    return;
  canvas.hidden = false;
  cover.hidden = true;
  const pick = (k, label, list) =>
    `<div class="row"><span>${label}</span><div class="picker">${btn("prev:" + k, "Anterior", "back", "round slim")}<strong>${list[k === "name" ? heroes.indexOf(draft.name) : draft[k]]}</strong>${btn("next:" + k, "Siguiente", "right", "round slim")}</div></div>`;
  const swatches = (k, label, list, names) =>
    `<div class="row"><span>${label}</span><div class="picker">${list.map((c, i) => `<button class="swatch ${draft[k] === i ? "on" : ""}" style="background-color:${c}" data-act="color:${k}:${i}" aria-label="${names[i]}" aria-pressed="${draft[k] === i}"></button>`).join("")}</div></div>`;
  panel(
    "create",
    "Tu guardián",
    pick("name", "Nombre", heroes) +
      pick("look", "Estilo", ["Viajero", "Melena", "Audífonos"]) +
      swatches("hair", "Cabello", hair, [
        "Negro",
        "Castaño",
        "Blanco",
        "Violeta",
      ]) +
      swatches(
        "skin",
        "Piel",
        ["#f5ae78", "#b86f4f", "#ffd1a2", "#8e4d39"],
        ["Ámbar", "Cobre", "Arena", "Caoba"],
      ) +
      swatches("scarf", "Bufanda", colors, [
        "Roja",
        "Turquesa",
        "Violeta",
        "Dorada",
        "Azul",
      ]) +
      `<div class="actions">${btn("start", "Comenzar aventura", "play", "btn gold")}</div>`,
    { type: "create" },
  );
}
async function start(p) {
  panel("loading", place(p), "<p>Preparando la aventura…</p>", {
    close: false,
  });
  if (!(await renderer())) return;
  canvas.hidden = false;
  cover.hidden = true;
  view.preview = "";
  view.avatar(p.avatar);
  game = new Game(p, view, onGame);
  save();
  resume();
  if(game.recovered)toast("¡Listo! Te devolvimos a un lugar seguro.");
  if (!p.met)
    dialog(
      "opening",
      "sol",
      "Solovino",
      `¡Guau! ¡Guau!`,
      `Te despiertas con Solovino tirando de tu bufanda. Son las 7:07. Todos los relojes se han detenido. De tu mochila sale una voz que susurra tu nombre…`,
      "Vamos, Solovino",
      "awaken",
      false,
    );
}
function dialog(id, image, title, text, hint, cta, action, closable = true) {
  panel(
    id,
    "",
    `<div class="speaker">${face(image)}<div><span class="eyebrow">${title}</span><strong>${text}</strong>${hint ? `<p class="detail">${hint}</p>` : ""}</div></div><div class="actions">${closable ? btn("resume", "Ahora no", "", "slim") : ""}${btn(action, cta, "right", "btn gold").replace("<button ", '<button id="primary" ')}</div>`,
    { type: "talk", close: false },
  );
}
function talk(i) {
  let n = neighbors[i],
    again = current().done.includes(i);
  dialog(
    "talk",
    n.face,
    n.name + " · " + n.job,
    again ? n.after : n.intro,
    n.hint,
    again ? "Repetir prueba" : n.trial,
    "trial:" + i,
  );
}
function win({ i, record, first }) {
  const n = neighbors[i],
    p = current();
  dialog(
    "win",
    n.face,
    n.name,
    n.after,
    (first
      ? `+210 XP · +25 Elyx · Carta de ${creatures[n.card][0]}. ${perks[n.card]}`
      : "+15 XP · +3 Elyx") +
      (record ? " · Récord de " + p.record.toFixed(1) + " s" : ""),
    p.done.length === 3 && !p.end ? "Mirar al cielo" : "Seguir explorando",
    "resume",
    false,
  );
}
function film() {
  mode = "film";
  reset();
  game.cinema = 0.001;
  layer.hidden = hud.hidden = $("toast").hidden = true;
  $("film").hidden = false;
  $("subtitles").textContent = "";
  dirty = true;
}
function openAtlas() {
  panel(
    "atlas",
    "Las siete dimensiones",
    atlasUI.atlas(
      current(),
      !!(game?.trial || game?.road.play),
      slots.some((s) => !s),
    ),
    { wide: true, tag: "Atlas de los núcleos · 5.10" },
  );
}
function onGame(id, v) {
  switch (id) {
    case "atlas":
      return openAtlas();
    case "brief":
      return panel("brief", game.road.q.label, atlasUI.briefing(game.road), {
        tag: place(current()),
      });
    case "chapter": {
      const { q, id, won } = v;
      $("toast").hidden = true;
      return panel(
        "chapter",
        won ? "¡Núcleo recuperado!" : q.label,
        atlasUI.chapter(v),
        {
          tag: worlds[id].name + " · " + q.version,
        },
      );
    }
    case "defeat":
      return panel(
        "defeat",
        game.road.q.label,
        "<p>La prueba terminó. Recuperaste tu salud y conservas todo lo ganado. " +
          (game.road.q.kind === "ride"
            ? "La huella te orienta hacia el próximo aro."
            : "Mantén el rayo y usa la descarga cada cinco aciertos.") +
          '</p><div class="actions">' +
          btn("resume", "Explorar") +
          btn("challenge", "Reintentar", "play", "btn gold") +
          "</div>",
      );
    case "ship":
      return panel(
        "ship",
        "Hangar de Astralyon",
        '<p>Selecciona tu nave. Cada modelo tiene su propio acabado.</p><div class="stack">' +
          ["Exploradora · Gratis", "Aurora · 18 Elyx", "Solaris · 35 Elyx"]
            .map((n, i) => btn("ship:" + i, n, "star", "btn"))
            .join("") +
          "</div>",
        { tag: "3.2 · Taller de naves" },
      );
    case "buy":
      $("toast").hidden = true;
      return panel(
        "buy",
        shops[current().journey.shopIndex ?? 0].name,
        atlasUI.shopMenu(current()),
        { tag: "Mercado · Tierra" },
      );
    case "fusion":
      return panel("fusion","Forja de la unión",
        '<p>Elige dos aliados. No perderás ninguna criatura; sus energías se combinarán.</p><div class="fusionGrid">'+
        [["Flaryx","Voltaris","Tormenta ígnea","Ataque +1; descarga +4",1,5],["Crywolf","Aquaris","Marea cristalina","Un escudo extra por combate",2,4]].map(([a,b,t,h,x,y],i)=>'<button class="fusionChoice" data-act="fuse:'+i+'"><div class="pair"><div class="card">'+guide.card(x)+'</div><div class="card">'+guide.card(y)+'</div></div><strong>'+t+'</strong><small>'+a+' + '+b+' · '+h+'</small></button>').join("")+'</div>',
        {tag:"Ignathor · 5.3",wide:true});
    case "homecoming":
      if(game.road.j.cores!==7||game.road.j.homecoming)return;
      return panel("homecoming","El destino de las siete dimensiones",
        '<p>La séptima llave brilla. Ya no tienes que obedecer a nadie. ¿Qué harás con el poder de los núcleos?</p><div class="endingGrid">'+endings.map((e,i)=>'<button class="endingChoice" data-act="resolve:'+i+'">'+atlasUI.landmark([0,1,2][i])+'<span><strong>'+e.name+'</strong><small>'+e.short+'</small></span></button>').join("")+'</div>',
        {tag:"5.10 · Tres destinos posibles",wide:true});
    case "resolution":
      game.road.moveTo("town");
      $("toast").hidden=true;
      return dialog("ending","sol","Lumaria · 7:08",v?.name||"El tiempo vuelve a correr",
        (v?.story||"Solovino deja la pelota en el tapete.")+" +707 XP · +70 Elyx.",
        "Ver créditos","endCredits",false);
    case "post":
      return panel("chapter",v.name,'<p>'+v.story+'</p><div class="row rewards">+180 XP · +35 Elyx</div><div class="actions">'+btn("resume","Seguir explorando")+btn(v.last?"epilogue":"pawguide",v.last?"Ver Nueva Partida+":"Siguiente misión","paw","btn gold")+'</div>',{tag:"Epílogo · 5.10"});
    case "fx":
      return effect(v);
    case "msg":
      return toast(v);
    case "money":
      $("badge").classList.remove("pop");
      void $("badge").offsetWidth;
      $("badge").classList.add("pop");
      break;
    case "save":
      return save();
    case "hurt":
      effect(2);
      $("hurt").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 510 });
      break;
    case "talk":
      $("toast").hidden = true;
      return talk(v);
    case "entered":
      save();
      effect(0);
      cacheKey = "";
      dirty = true;
      if (game.road.active || current().area === "shop")
        return toast(
          game.road.active
            ? current().area === "lab"
              ? "Laboratorio secreto"
              : worlds[game.road.id].region
            : "Tienda · Compra o usa Salir a la calle",
        );
      if (current().area === "town" && !current().outside) {
        current().outside = true;
        save();
        dialog(
          "entering",
          "alex",
          "Lumaria · El despertar",
          "El cielo está despejado, pero se oye un trueno bajo las calles.",
          "Busca a Lía, Bruno e Inés. En el mapa puedes localizar la tienda, la moto y el carro. " +
            (document.body.classList.contains("mobile")
              ? "Toca la huella para que Solovino te guíe."
              : gamepad
                ? "Pulsa arriba en la cruceta para que Solovino te guíe."
                : "Pulsa G para que Solovino te guíe."),
          "Explorar la plaza",
          "resume",
          false,
        );
      } else
        toast(
          current().area === "town"
            ? "Lumaria · " + districtName(current().x, current().z)
            : "Casa del guardián",
        );
      return;
    case "card":
      panel("reward", creatures[v][0], guide.cardInfo(v, current(), true), {
        tag: "Nueva carta · +75 XP",
        wide: true,
      });
      break;
    case "win":
      win(v);
      break;
    case "fail":
      panel(
        "failure",
        v === 1 ? "Se acabó el tiempo" : "Las sombras te alcanzaron",
        `<p>${v === 1 ? "Salta dentro de los aros altos. La huella te orienta hacia el siguiente aro." : "Muévete mientras lanzas pulsos y sal de las zonas rojas. Tu salud se ha recuperado."}</p><div class="actions">${btn("resume", "Explorar")}${btn("trial:" + v, "Reintentar", "play", "btn gold")}</div>`,
      );
      save();
      break;
    case "ending":
      $("film").hidden = true;
      dialog(
        "ending",
        "noxu",
        "Una voz entre las estrellas",
        `«${current().avatar.name}… ¿me oyes? Soy Noxu. Dile a Solovino que no deje que abran la puerta».`,
        "La primera señal pedía abrirla. ¿Quién envió la otra? Sigue a Noxu al valle del meteorito. Desde Dimensiones puedes regresar a Lumaria cuando quieras.",
        "Seguir a Noxu",
        "travel:0",
        false,
      );
      break;
    case "begin":
      if (v === 0) {
        startMemory();
      } else {
        resume();
        $("toast").hidden = true;
      }
      break;
  }
}
function leaveTrial() {
  game.trial = null;
  clearTimeout(flashTimer);
  resume();
}
function startMemory() {
  let keys = [Math.floor(Math.random() * 3)];
  for (let i = 1; i < 5; i++)
    keys.push((keys[i - 1] + 1 + Math.floor(Math.random() * 2)) % 3);
  seq = { round: 0, keys, n: 0, ready: false };
  memory();
}
function memory() {
  let len = 3 + seq.round;
  seq.n = 0;
  seq.ready = false;
  panel(
    "memory",
    "La señal de Lía",
    `<p id="pattern">Mira y recuerda los ${len} destellos.</p><div class="crystals">${["Luna", "Sol", "Estrella"].map((c, i) => `<button class="crystal c${i}" data-act="tone:${i}" aria-label="${c}"><b>${["☾", "☀", "✦"][i]}</b><span>${i + 1} · ${c}</span></button>`).join("")}</div><div class="actions">${btn("listen", "Repetir señal", "speaker")}</div>`,
    { tag: "Secuencia " + (seq.round + 1) + " de 3" },
  );
  const play = (i) => {
    if (mode !== "memory") return;
    if (i >= len) {
      seq.ready = true;
      $("pattern").textContent = "¡Tu turno! Repite la secuencia.";
      return;
    }
    light(i, seq.keys[i]);
    flashTimer = setTimeout(() => play(i + 1), 745);
  };
  flashTimer = setTimeout(() => play(0), 650);
}
function light(i, k) {
  let el = layer.querySelector(".c" + k);
  el.classList.add("lit");
  effect(1, [0.71, 1, 1.37][k]);
  setTimeout(() => el.classList.remove("lit"), 473);
}
function tone(i) {
  if (!seq.ready || mode !== "memory") return;
  light(seq.n, i);
  if (i !== seq.keys[seq.n]) {
    seq.ready = false;
    $("pattern").textContent = "Una estrella cambió. Escucha otra vez.";
    flashTimer = setTimeout(memory, 1250);
    return;
  }
  seq.n++;
  $("pattern").textContent = "¡Bien! " + seq.n + " de " + (3 + seq.round);
  if (seq.n === 3 + seq.round) {
    seq.ready = false;
    seq.round++;
    flashTimer = setTimeout(() => {
      if (seq.round === 3) game.finish(0);
      else memory();
    }, 732);
  }
}

async function act(keyName) {
  if (!keyName) return;
  audioStart(opts);
  let [a, b, c] = keyName.split(":"),
    i = +b;
  if (!["shoot", "tone", "use", "jump"].includes(a)) effect(0);
  switch (a) {
    case "back":
      close();
      break;
    case "atlas":
      openAtlas();
      break;
    case "ship":
      game.road.chooseShip(i);
      break;
    case "visitportals": {
      resume();
      const r = game.road;
      r.moveTo("town");
      r.follow = [...portalSquare, "Plaza de los siete portales"];
      game.sniff();
      break;
    }
    case "town":
    case "travel": {
      resume();
      if (a === "travel" && i > 0 && !isOpen(current(), i)) {
        toast("Vence a " + worlds[i - 1].boss + " para abrir este portal.");
        break;
      }
      if (
        a === "travel" &&
        i > 0 &&
        !(current().journey.visited || []).includes(i)
      ) {
        const r = game.road;
        if (r.moveTo("town")) {
          r.follow = [...portalSites[i], worlds[i].name];
          game.sniff();
        } else toast("Termina la prueba antes de viajar.");
      } else if (!game.road.moveTo(a === "town" ? "town" : "rift" + i))
        toast("Termina la prueba antes de viajar.");
      break;
    }
    case "challenge":
      $("toast").hidden = true;
      game.road.start();
      resume();
      break;
    case "judge":
      game.road.judgment(i);
      break;
    case "fuse": game.road.chooseFusion(i);break;
    case "resolve": game.road.resolve(i);break;
    case "epilogue": {
      const j=current()?.journey;if(!j?.homecoming)break;
      panel("epilogue","Después de los siete núcleos",'<p>Final: <b>'+endings[j.ending??1].name+'</b></p><div class="stack">'+epilogue.map((q,n)=>'<div class="slot"><span>'+q.name+'<small>'+(n<j.post?"Completada":q.action)+'</small></span>'+ic(n<j.post?"check":"compass")+'</div>').join("")+'</div><div class="actions">'+(j.post<epilogue.length?btn("postguide","Continuar epílogo","paw","btn gold"):"")+btn("newplus","Nueva Partida+","star")+'</div><p class="muted">Nueva Partida+ conserva niveles, cartas, equipo y Elyx en una casilla nueva. Los jefes son un 20 % más fuertes por ciclo (hasta +60 %).</p>',{tag:"5.10 · Epílogo"});
      break;
    }
    case "postguide":{
      const j=current()?.journey;if(!j?.homecoming||!epilogue[j.post])break;
      if(current().area!=="town"&&!game.road.moveTo("town"))break;
      game.road.follow=null;resume();game.sniff();break;
    }
    case "newplus":{
      if(!current()?.journey.homecoming)break;
      if(!slots.some(s=>!s)){toast("No hay una casilla libre. Libera una desde Partidas antes de empezar.");break;}
      panel("ngplus","Nueva Partida+",'<p>Reinicia los siete portales en una casilla libre. Tu partida original se conservará, así como tu personaje, rango y equipo.</p><div class="actions">'+btn("epilogue","Cancelar")+btn("confirmplus","Empezar de nuevo","play","btn gold")+'</div>');
      break;
    }
    case "confirmplus":{
      if(!current()?.journey.homecoming)break;
      const free=slots.findIndex(s=>!s);if(free<0){toast("No hay una casilla libre.");break;}
      const next=newPlus(current());save();idx=free;await start(next);break;
    }
    case "homecoming":
      onGame("homecoming");
      break;
    case "exitshop":
      if(current()?.area==="shop"){resume();game.road.exitShop();}
      break;
    case "buyitem":
      game.road.buy(i);
      panel(
        "buy",
        shops[current().journey.shopIndex ?? 0].name,
        atlasUI.shopMenu(current(), $("toast").textContent),
        {
          tag: "Mercado · Tierra",
        },
      );
      $("toast").hidden = true;
      break;
    case "district":
    case "locateshop": {
      const d=a==="district"?destinations[i]:shops[i];
      if(!d)break;
      
      const park=game.road.drive&&a==="locateshop";
      game.road.follow=[d.pos[0],d.pos[1]+(park?4.5:0),park?"Estacionar · "+d.name:d.name];resume();game.sniff();break;
    }
    case "delivery": game.road.follow=null;resume();game.sniff();break;
    case "locate": {
      const r = game.road;
      r.follow = [
        storeDoor,
        ...r.j.parking,
        portal,
        [0, 16.3],
        portalSquare,
        shops[1].pos,
        shops[2].pos,
        shops[3].pos,
        labDoor,
      ][i].concat(
        [
          "Mercado",
          "Moto",
          "Carro",
          "Meteorito",
          "Casa",
          "Siete portales",
          "Cafetería Aurora",
          "Taller Nova",
          "Botica Estelar",
          "Laboratorio secreto",
        ][i],
      );
      if(r.drive&&[0,6,7,8,9].includes(i)){
        r.follow[1]+=4.5;r.follow[2]="Estacionar · "+r.follow[2];
      }
      resume();
      game.sniff();
      break;
    }
    case "pawguide":
      resume();
      game.sniff();
      break;
    case "skipNew":
    case "new":
      quickStart = a === "skipNew";
      idx = slots.findIndex((s) => !s);
      if (idx < 0) {
        showSlots();
        break;
      }
      draft = newHero();
      await create();
      break;
    case "continue":
      idx = slots.reduce(
        (u, x, k) => (x && (!slots[u] || x.saved > slots[u].saved) ? k : u),
        0,
      );
      await start(slots[idx]);
      break;
    case "slot":
      quickStart = false;
      idx = i;
      if (slots[i]) await start(slots[i]);
      else {
        draft = newHero();
        await create();
      }
      break;
    case "delete":
      panel(
        "erase",
        "¿Borrar esta partida?",
        `<p>Se eliminará el avance de ${slots[i].avatar.name} en la casilla ${i + 1} de este navegador. No se puede deshacer.</p><div class="actions">${btn("slots", "Cancelar")}${btn("erase:" + i, "Borrar partida", "trash")}</div>`,
      );
      break;
    case "erase":
      slots[i] = null;
      put(key(i), null);
      showSlots();
      break;
    case "color":
      draft[b] = +c;
      create();
      break;
    case "prev":
    case "next": {
      let dir = a === "next" ? 1 : -1;
      if (b === "name")
        draft.name =
          heroes[
            (heroes.indexOf(draft.name) + dir + heroes.length) % heroes.length
          ];
      else draft.look = (draft.look + dir + 3) % 3;
      create();
      break;
    }
    case "start": {
      const p = fresh(draft);
      if (quickStart)
        Object.assign(p, {
          area: "rift0",
          x: 0,
          z: 16.5,
          yaw: 0,
          met: true,
          end: true,
          outside: true,
          cards: [0],
        });
      await start(p);
      if (quickStart && game)
        dialog(
          "first",
          "noxu",
          "Tierra · 7:07",
          "¡El meteorito ha caído detrás de Lumaria!",
          "Solovino ha seguido al extraño gato de la mochila. Acércate al cristal del valle. Puedes visitar la ciudad desde Pausa y Dimensiones.",
          "Explorar el valle",
          "resume",
          false,
        );
      quickStart = false;
      break;
    }
    case "slots":
      showSlots();
      break;
    case "sound":
      opts.music = !opts.music;
      audioStart(opts);
      syncOptions();
      break;
    case "full":
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else
          await document.documentElement.requestFullscreen({
            navigationUI: "hide",
          });
      } catch {
        toast("Puedes instalar el juego para abrirlo a pantalla completa.");
      }
      break;
    case "toggle": {
      const pick = {
        quality: ["auto", "high", "low"],
        touch: ["auto", "on", "off"],
        sens: [1, 1.5, 0.64],
      }[b];
      opts[b] = pick ? pick[(pick.indexOf(opts[b]) + 1) % 3] : !opts[b];
      audioStart(opts);
      syncOptions();
      settings();
      break;
    }
    case "install":
      if (deferInstall) {
        const evt = deferInstall;
        deferInstall = null;
        try {
          await evt.prompt();
          await evt.userChoice;
          break;
        } catch {}
      }
      panel(
        "install",
        "Instalar Guardianes",
        `<p>Abre el enlace en el navegador del dispositivo donde jugarás.</p><div class="bookPage"><p><b>Android</b> · En Chrome, abre ⋮ y elige «Añadir a pantalla de inicio» o «Instalar aplicación».</p><p><b>iPhone o iPad</b> · En Safari, pulsa Compartir y «Añadir a pantalla de inicio».</p><p><b>Computador</b> · Busca el icono de instalar en la barra de direcciones de Chrome o Edge.</p></div><p class="detail" id="offlineNote">Comprobando recursos sin conexión…</p>`,
      );
      offlineStatus();
      break;
    case "title":
      title();
      break;
    case "resume":
      resume();
      break;
    case "awaken":
      current().met = true;
      save();
      resume();
      effect(3);
      break;
    case "pause":
      pause();
      break;
    case "settings":
      settings();
      break;
    case "help":
      panel(
        "help",
        "Controles",
        guide.help(Number.isNaN(i) ? (gamepad ? 1 : coarse ? 2 : 0) : i),
      );
      break;
    case "credits":
    case "endCredits": {
      let final = a === "endCredits";
      panel(
        final ? "finished" : "credits",
        final ? "Los siete núcleos" : "Créditos",
        `<div class="credits"><img src="art/titulo.webp" alt="Guardianes de las Dimensiones"><small>Creador y director</small><strong>Matías</strong><small>Apoyo, enseñanza y desarrollo</small><strong>Papá de Matías</strong><small>Historia y criaturas</small><strong>Matías y ChatGPT</strong><small>Versión web</small><strong>Three.js · Codex</strong><small>Prototipo original</small><strong>Pillowfort</strong>${final ? "<p>7:08 · "+ (current()?.journey.choice||"El tiempo vuelve a correr")+"<br>¡Gracias por jugar y salvar las siete dimensiones!</p>" : ""}</div>${final ? '<div class="actions">' + btn("title", "Inicio", "home") + btn("epilogue", "Epílogo y Nueva Partida+", "star", "btn gold") + btn("resume","Explorar","compass") + "</div>" : ""}`,
        { close: final ? "resume" : "back" },
      );
      break;
    }
    case "book":
      showBook(i || 0);
      break;
    case "chapter":
      showBook(2, i);
      break;
    case "companion":
      panel("card", "Solovino", atlasUI.companion(current()), {
        tag: "Carta especial · Tierra",
      });
      break;
    case "card":
      panel("card", creatures[i][0], guide.cardInfo(i, current()), {
        wide: true,
        tag: "Carta 0" + (i + 1) + " de 07",
      });
      break;
    case "quests":
      panel(
        "quests",
        "Misiones",
        game.road.active || current().end
          ? atlasUI.route(game)
          : guide.quests(current()),
      );
      break;
    case "bag":
      showBag();
      break;
    case "eat":
      game.food();
      showBag();
      break;
    case "map":
      panel(
        "map",
        "Mapa",
        current().area === "home"
          ? guide.map(current(), game)
          : atlasUI.localMap(game),
        {
          wide: true,
        },
      );
      break;
    case "track":
      game.road.follow = null;
      game.track = i;
      resume();
      game.sniff();
      break;
    case "trial":
      game.begin(i);
      break;
    case "abandon":
      if (game.road.play) {
        game.road.abort();
        resume();
      } else leaveTrial();
      break;
    case "listen":
      memory();
      break;
    case "tone":
      tone(i);
      break;
    case "skip":
      game.skipFilm();
      break;
    case "reload":
      location.reload();
      break;
    case "use":
      if (playing()) game.use(true);
      break;
    case "jump":
      if (playing()) game.jump();
      break;
    case "shoot":
      if (playing()) game.shoot();
      break;
    case "paw":
      if (playing()) game.sniff();
      break;
    case "item":
      if (playing()) {
        game.slot = 1 - game.slot;
        toast(
          game.slot
            ? "Objeto · Guía de Solovino"
            : "Objeto · Pan × " + current().food,
        );
      }
      break;
    case "special":
      if (playing()) game.slot ? game.sniff() : game.food();
      break;
  }
}
let held = new Set(),
  joyX = 0,
  joyZ = 0,
  grip = -1,
  drag = null,
  dragged = false,
  rt = false,
  aim = false,
  prevPad = [],
  padAxes = [0, 0, 0, 0],
  padButton = false, padNav=0,padRepeat=0;
function reset() {
  held.clear();
  joyX = joyZ = 0;
  grip = -1;
  drag = null;
  rt = aim = false;
  $("stick").firstElementChild.style.transform = "";
}
function pressed(code) {
  return +held.has(code);
}
function input() {
  const dx =
    joyX +
    padAxes[0] +
    pressed("KeyD") +
    pressed("ArrowRight") -
    pressed("KeyA") -
    pressed("ArrowLeft");
  const dz =
    joyZ +
    padAxes[1] +
    pressed("KeyS") +
    pressed("ArrowDown") -
    pressed("KeyW") -
    pressed("ArrowUp");
  return {
    dx,
    dz,
    fast:
      held.has("ShiftLeft") ||
      held.has("ShiftRight") ||
      Math.hypot(joyX, joyZ) > 0.93 ||
      Math.hypot(padAxes[0], padAxes[1]) > 0.88 || prevPad[10],
    turn: (pressed("KeyQ") - pressed("KeyE") - padAxes[2]) * 2.42,
    pitch: padAxes[3] * 0.816,
    aim: held.has("KeyK") || aim || prevPad[6],
  };
}
const keys = {
  KeyF: "use",
  Enter: "use",
  Space: "jump",
  KeyJ: "shoot",
  KeyG: "paw",
  KeyM: "quests",
  KeyP: "atlas",
  KeyI: "bag",
  Tab: "map",
  KeyH: "special",
  KeyR: "item",
  Escape: "pause",
};
function navigate(n) {
  const items = Array.from(
    (mode === "title" ? cover : layer).querySelectorAll(
      "button:not(:disabled)",
    ),
  ).filter((it) => it.offsetWidth);
  if (!items.length) return;
  const focused = items.indexOf(document.activeElement);
  let i =
    focused < 0
      ? n < 0
        ? items.length - 1
        : 0
      : (focused + n + items.length) % items.length;
  items.forEach((e) => e.classList.remove("pad"));
  items[i].focus();
  items[i].classList.add("pad");
  items[i].scrollIntoView({ block: "nearest" });
}
function choose() {
  if (mode === "title" && !cover.contains(document.activeElement))
    return act($("menu").querySelector("button").dataset.act);
  if (mode === "film") return act("skip");
  let el = document.activeElement;
  if (
    el?.closest?.(mode === "title" ? "#cover" : "#overlay") &&
    el.matches("button")
  )
    el.click();
  else
    (
      $("primary") ||
      layer.querySelector("button.gold") ||
      layer.querySelector('button:not([data-act="back"])')
    )?.click();
}
function send(action) {
  if (mode === "loading") return;
  if (action === "back" || (action === "pause" && !playing())) return close();
  if (playing()) return act(action);
  if (action === "use" || action === "jump") choose();
}
window.addEventListener("keydown", (e) => {
  let c = e.code;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (playing()) {
    if (
      keys[c] ||
      c.startsWith("Arrow") ||
      ["KeyA", "KeyD", "KeyW", "KeyS", "KeyE", "KeyQ"].includes(c)
    )
      e.preventDefault();
    held.add(c);
    if (!e.repeat && keys[c]) send(keys[c]);
    return;
  }
  if (e.repeat || mode === "loading") return;
  if (c === "Escape") {
    e.preventDefault();
    close();
  } else if (c === "Enter" || c === "Space") {
    e.preventDefault();
    choose();
  } else if (mode === "memory" && /^Digit[123]$/.test(c)) tone(+c.at(-1) - 1);
  else if (c.startsWith("Arrow")) {
    e.preventDefault();
    navigate(c === "ArrowRight" || c === "ArrowDown" ? 1 : -1);
  } else if (c === "Tab" && mode !== "title") {
    e.preventDefault();
    navigate(e.shiftKey ? -1 : 1);
  }
});
window.addEventListener("keyup", (e) => held.delete(e.code));
window.addEventListener("blur", () => {
  reset();
  if (playing()) pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    reset();
    save();
    if (playing()) pause();
  }
});
window.addEventListener("pagehide", save);
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-act]");
  if (b && !b.disabled) {
    if (["shoot", "jump", "paw", "use"].includes(b.dataset.act) && e.detail > 0)
      return;
    act(b.dataset.act);
  }
});
document.addEventListener("pointerdown", (e) => {
  let b = e.target.closest("button");
  if (b && playing()) {
    if (["shoot", "aim"].includes(b.dataset.act))
      b.setPointerCapture(e.pointerId);
    if (["shoot", "jump", "paw", "use"].includes(b.dataset.act)) {
      e.preventDefault();
      act(b.dataset.act);
      if (b.dataset.act === "shoot" && playing()) rt = true;
    }
    if (b.dataset.act === "aim") aim = true;
  }
  if (!playing()) return;
  if (e.target.closest("#stick")) {
    grip = e.pointerId;
    $("stick").setPointerCapture(grip);
    moveStick(e);
    return;
  }
  if (e.target === canvas) {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    dragged = false;
  }
});
function moveStick(e) {
  const { left, top, width } = $("stick").getBoundingClientRect(),
    r = width * 0.36;
  let dx = e.clientX - left - width / 2,
    dy = e.clientY - top - width / 2,
    k = Math.max(r, Math.hypot(dx, dy));
  joyX = dx / k;
  joyZ = dy / k;
  $("stick").firstElementChild.style.transform =
    `translate(${r * joyX}px,${r * joyZ}px)`;
}
document.addEventListener("pointermove", (e) => {
  if (!playing()) return;
  if (e.pointerId === grip) moveStick(e);
  if (drag?.id === e.pointerId) {
    let x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (!dragged && Math.hypot(x, y) < 3) return;
    dragged = true;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (game.trial) game.trial.steer = 0;
    game.road.manual = 1.5;
    game.p.yaw -= x * 0.0068 * opts.sens;
    game.player.pitch = clamp(
      game.player.pitch - y * 0.0029 * opts.sens,
      -0.3,
      0.59,
    );
  }
});
for (let name of ["pointerup", "pointercancel"])
  document.addEventListener(name, (e) => {
    if (grip === e.pointerId) {
      grip = -1;
      joyX = joyZ = 0;
      $("stick").firstElementChild.style.transform = "";
    }
    if (drag?.id === e.pointerId) {
      if (
        name === "pointerup" &&
        !dragged &&
        playing() &&
        e.pointerType === "mouse"
      )
        game.shoot();
      drag = null;
    }
    if (e.target.closest?.('[data-act="aim"]')) aim = false;
    if (e.target.closest?.('[data-act="shoot"]') || e.pointerType === "mouse")
      rt = false;
  });
function pollPad() {
  let pad;try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected);}catch{}
  if (!pad) {
    padAxes.fill(0);
    prevPad = [];padNav=0;padRepeat=0;
    gamepad = false;
    return;
  }
  let now = pad.buttons.map((b) => b.pressed || b.value>0.57),
    hit = (i) => now[i] && !prevPad[i];
  padAxes = [0, 1, 2, 3].map((i) =>
    Math.abs(pad.axes[i]) > 0.19 ? pad.axes[i] : 0,
  );
  if (now.some(Boolean) || padAxes.some(Boolean)) gamepad = true;
  if (hit(0)) send("use");
  else if (hit(1)) send("back");
  else if (hit(9)) send("pause");
  else if (playing()) {
    if(hit(11)&&game){game.player.pitch=0;const t=game.target;if(t)game.p.yaw=Math.atan2(game.p.x-t[0],game.p.z-t[1]);}
    for (const [n, a] of [
      [2, "bag"],
      [3, "quests"],
      [4, "special"],
      [5, "item"],
      [8, "map"],
      [12, "paw"],
      [13, "bag"],
      [14, "quests"],
      [15, "map"],
    ])
      if (hit(n)) send(a);
  } else if (hit(12) || hit(14)) navigate(-1);
  else if (hit(13) || hit(15)) navigate(1);
  prevPad = now;
}

function marker([x, z, label], y = 2.88, main = true, done = false) {
  let q = view.project(x, y, z);
  const limit = innerWidth < 600 ? 68 : 80,
    edge =
      q.x < (innerWidth <= 790 ? 188 : 260) ||
      q.x > innerWidth - (innerWidth <= 790 ? 156 : 235),
    dy = clamp(
      q.y,
      edge
        ? innerHeight < 490
          ? 124
          : innerWidth < 790
            ? 133
            : 179
        : game.trial
          ? 124
          : 87,
      innerHeight - 81,
    ),
    dx = clamp(q.x, limit, innerWidth - limit);
  if (!q.visible) {
    if (!main) return "";
    const p = game.p,
      angle = Math.atan2(x - p.x, p.z - z) + p.yaw;
    const sx = Math.sin(angle),
      sz = Math.cos(angle);
    const up = sz > 0.3,
      flat = innerHeight < 490;
    let u = clamp(innerWidth * (0.5 + sx * 0.55), limit, innerWidth - limit);
    return `<div class="mark off" style="left:${u}px;top:${flat ? innerHeight * 0.465 : up ? Math.max(177, innerHeight * 0.26) : innerHeight * 0.65}px"><span>${label} · ${Math.round(dist(p, x, z))} m</span><b style="transform:rotate(${angle}rad)">↑</b></div>`;
  }
  return `<div class="mark ${main ? "track" : ""}" style="left:${dx}px;top:${dy}px"><span>${label}${main ? " · " + Math.round(dist(game.p, x, z)) + " m" : ""}</span><b>${done ? "✓" : main ? "!" : "◆"}</b></div>`;
}
function updateHud() {
  let { p, trial: q, nearby, track, road: r } = game,
    h = p.area === "home" || p.area === "shop";
  let target = game.target,
    prompt = game.prompt,
    progress = p.done.length;
  const touch = document.body.classList.contains("mobile");
  const key = [
    p.area,
    r.message,
    r.play?.type,
    r.vehicle,
    r.j.cores,
    p.hp,
    p.money,
    p.xp,
    p.cards.length,
    p.chests.length,
    progress,
    gamepad,
    track,
    q?.id,
    p.end,
    touch,
    p.pantry,
  ].join("-");
  if (key !== cacheKey) {
    cacheKey = key;
    $("badge").innerHTML =
      face("alex") +
      `<div><div class="stats"><b>${p.avatar.name}</b><small>Nv. ${level(p)}</small><i>${rank(p)[0]}</i></div><div class="meter"><i style="width:${p.hp}%"></i><span>${p.hp} / 100</span></div><div class="xp"><i style="width:${p.xp % 100}%"></i></div></div>`;
    $("mission").innerHTML =
      ic("compass") +
      "<span>" +
      (q
        ? neighbors[q.id].task
        : r.message
          ? r.message
          : h
            ? "Sal de casa"
            : p.end
              ? `Cartas ${p.cards.length + Number(!!p.paw)}/7 · Cofres ${p.chests.length}/3`
              : `Habla con los vecinos · ${progress}/3`) +
      "</span>";
    $("topRight").innerHTML =
      `<div class="wallet plate">${ic("coin")} ${p.money}</div>` +
      orb("map", "Mapa", "map") +
      orb("pause", "Pausa", "pause");
    $("hint").innerHTML = touch
      ? ""
      : gamepad
        ? "<b>L</b> Mover <b>R</b> Cámara <b>A</b> Saltar / hablar <b>RT</b> Pulso"
        : "<b>WASD</b> Mover <b>Q E</b> Cámara <b>Espacio</b> Saltar <b>F</b> Acción " +
          (h ? "" : "<b>J</b> Pulso <b>G</b> Guía");
    if (!touch && p.area==="shop")$("hint").innerHTML=gamepad?"<b>A</b> Interactuar · <b>Menú</b> Salir a la calle":"<b>WASD</b> Mover · <b>F</b> Interactuar · <b>Esc</b> Salida rápida";
    if (!touch && r.boss)
      $("hint").innerHTML = gamepad
        ? "<b>RT</b> Pulso continuo <b>A</b> Descarga / Salto"
        : "Mantén <b>J</b> Pulso <b>F</b> Descarga <b>Espacio</b> Salto";
    $("skills").classList.toggle("indoors", h || r.drive);
    $("shopExit").hidden=p.area!=="shop";
  }
  let marks = "";
  if (!q && p.area === "town" && !r.drive) {
    for (const [x, z, label] of [
      ...shops.map((s) => [...s.pos, s.name]),
      ...portalSites.map((s, i) => [...s, worlds[i].name]),
      ...r.j.parking.map((pos, i) => [...pos, vehicleNames[i]]),
    ]) {
      if (dist(p, x, z) < 9.5 && target?.[2] !== label && dist(p, x, z) > 2.1)
        marks += marker([x, z, label], label === "Tienda" ? 3.2 : 1.7, false);
    }
    nearby.forEach((m, i) => {
      if (!p.done.includes(i) && i !== track)
        marks += marker([m.x, m.z, neighbors[i].name], 2.78, false);
    });
    if (
      !p.cards.includes(4) &&
      dist(p, 0, 0) < 5.58 &&
      target?.[2] !== "Fuente" &&
      prompt?.[0] !== "water"
    )
      marks += marker([0, 0, "Fuente"], 3.92, false);
    chests.forEach(([x, z], i) => {
      if (
        !p.chests.includes(i) &&
        (dist(p, x, z) < 5.4 || p.cards.includes(0)) &&
        !(target?.[2] === "Cofre" && target[0] === x)
      )
        marks += marker([x, z, "Cofre"], 1.78, false);
    });
  }
  if (p.area === "home" && !p.paw && !game.fetchTime && !prompt)
    marks += marker([-3.36, -2.62, "Pelota"], 1.04, false);
  if (p.area === "home" && !p.pantry)
    marks += marker([4.42, -4.77, "Pan"], 2.275, false);
  if (
    target &&
    !r.boss &&
    (!prompt ||
      q ||
      dist(p, target[0], target[1]) > 3.81 ||
      prompt[0] === "ball")
  )
    marks += marker(target, q ? 2.54 : h ? 2.49 : 2.814, true);
  $("marks").innerHTML = marks;
  $("prompt").hidden = !prompt;
  if (prompt) {
    let keyName = touch ? "" : gamepad ? "A" : "F";
    $("prompt").innerHTML =
      (keyName ? "<b>" + keyName + "</b>" : "") + prompt[1] + ic("right");
  }
  const banner = $("challenge");
  banner.hidden = !q && !r.play;
  banner.classList.toggle("battle", !!r.boss);
  banner.classList.toggle("warning", !!r.play?.wind);
  if (r.play) {
    const k = r.boss;
    if (k)
      banner.innerHTML =
        "<strong>" +
        k.title + (r.id===6?" · Fase "+k.phase+"/3":"") +
        " · " +
        k.hp +
        " / " +
        k.max +
        '</strong><i><b style="width:' +
        (k.hp / k.max) * 100 +
        '%"></b></i><span>' +
        r.status +
        "</span>";
    else banner.textContent = r.status;
  }
  if (q?.id === 1)
    $("challenge").textContent =
      `${q.step} / 6  ·  ${Math.ceil(38 - q.time)} s${hoops[q.step]?.[2] ? "  ·  ¡Salta!" : ""}`;
  if (q?.id === 2)
    $("challenge").textContent =
      `Sombras ${q.hp.filter((h) => !h).length} / 5${q.mark ? " · ¡Esquiva!" : q.shield ? " · Escudo" : ""}`;
}
function tick(now) {
  requestAnimationFrame(tick);
  let elapsed = (now - currentFrame) / 1000;
  currentFrame = now;
  if (document.hidden) return;
  battle(playing() && !!game?.road?.boss);
  let dt = Math.min(0.099, elapsed || 0);
  pollPad();
  if (!view) return;
  if (mode === "create") {
    if (dirty || opts.motion) {
      view.portrait(draft, now * 0.001);
      dirty = false;
    }
    return;
  }
  if (!game || (!dirty && !playing() && mode !== "film")) return;
  if (playing() || mode === "film") {
    sessionTime += dt;
    sceneTime += dt;
    if ((rt || prevPad[7] || held.has("KeyJ")) && playing()) game.shoot();
    const ctl = input();
    for (let t = dt; t > 0.00001 && (playing() || mode === "film"); t -= 1 / 60)
      game.update(Math.min(1 / 60, t), ctl);
    if (opts.quality === "auto" && sessionTime > 2 && !view.slow) {
      view.budget = clamp(view.budget + (elapsed > 0.045 ? 1 : -0.5), 0, 26);
      if (view.budget > 24) {
        view.slow = true;
        view.resize();
      }
    }
  }
  view.draw(game, sceneTime);
  dirty = false;
  if (playing()) updateHud();
  else if (mode === "film") {
    let c = game.cinema;
    $("subtitles").textContent =
      c < 1.6
        ? "7:07 · Lumaria"
        : c < 5.41
          ? "Por primera vez en doce mil años, el reloj dio la hora."
          : "Y algo contestó desde la montaña.";
  }
}
window.addEventListener("resize", () => {
  view?.resize();
  dirty = true;
});
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  save();
  if (playing()) pause();
  toast("Renderizado en pausa. Tu partida está guardada.");
});
canvas.addEventListener("webglcontextrestored", () => {
  dirty = true;
  view?.resize();
});
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferInstall = e;
});
window.addEventListener("appinstalled", () => {
  deferInstall = null;
  document.querySelector(".install").hidden = true;
  toast("Guardianes está instalado.");
});
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  const hadController=!!navigator.serviceWorker.controller;
  let reloading=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
    if(hadController&&!reloading){reloading=true;location.reload();}
  });
  navigator.serviceWorker.register("./sw.js",{scope:"./"}).then(r=>r.update()).catch(()=>{});
}
async function offlineStatus() {
  let ready = false;
  try {
    let reg = await navigator.serviceWorker?.getRegistration();
    ready = !!reg?.active && reg.scope === new URL("./", location.href).href;
  } catch {}
  if ($("offlineNote"))
    $("offlineNote").textContent = ready
      ? "Listo para jugar sin conexión en este navegador."
      : "Mantén la conexión durante la primera carga para guardar los recursos.";
}
$("sparks").innerHTML = Array.from(
  { length: 41 },
  (_, i) =>
    `<i style="width:${(i % 3) + 2}px;height:${(i % 3) + 2}px;left:${(i * 73) % 97}%;animation-delay:-${(i * 2.39) % 10}s;animation-duration:${5 + (i % 6)}s"></i>`,
).join("");
$("skills").innerHTML =
  orb("paw", "Guía de Solovino", "paw") +
  orb("aim", "Apuntar", "aim") +
  orb("shoot", "Pulso", "bolt") +
  orb("jump", "Saltar", "jump");
title();
requestAnimationFrame(tick);
