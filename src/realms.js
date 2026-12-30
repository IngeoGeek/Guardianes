// The first location is a second region of Earth. The town and house remain intact.
export const worlds = [
  [
    "Tierra",
    "Valle del meteorito",
    "Kronex",
    "#6cffe3",
    "#638857",
    "#c8edff",
    "El guardián mecánico no quería atacarte. Alguien le ordenó que detuviera los relojes. Su cinta conserva una voz que suena como Noxu. Al fondo se oye una campana de Drakoria.",
  ],
  [
    "Drakoria",
    "Bastión del alba",
    "Vorthak",
    "#ffbb57",
    "#9b603b",
    "#ffc88a",
    "Vorthak te entrega una pluma con polvo de estrellas. El rey necesitaba siete minutos de mundos diferentes para volver a ver a su hija. ¿Por qué, si acabas de hablar con Lysera?",
  ],
  [
    "Astralyon",
    "Observatorio orbital",
    "Omega-X",
    "#aa98ff",
    "#5c497c",
    "#393682",
    "El telescopio te enseña dos Drakorias. En una, Lysera ha desaparecido. El rey que te dio la orden viene de esa otra línea del tiempo.",
  ],
  [
    "Cryonix",
    "Bahía de los espejos",
    "Glacior",
    "#89f4ff",
    "#a1d9f9",
    "#7fc3eb",
    "El hielo guardó dos ladridos. Uno suena al derecho y el otro al revés. Solo uno de los mundos puede devolverle a Solovino su pelota.",
  ],
  [
    "Aquarion",
    "Jardín de las mareas",
    "Abyssor",
    "#43ffe3",
    "#288e9a",
    "#1283aa",
    "Bajo el agua oyes la grabación completa. Noxu decía «¡No abran la puerta!». Alguien recortó la primera palabra.",
  ],
  [
    "Ignathor",
    "Caldera de la forja",
    "Magmorth",
    "#ff8840",
    "#623740",
    "#ee7852",
    "Magmorth funde los sellos falsos. Tras ellos aparece la firma de Zarkhion. Engañó al rey para que uniera los mundos y abriera su prisión.",
  ],
  [
    "Nullex",
    "El minuto perdido",
    "Zarkhion",
    "#ef9aff",
    "#453566",
    "#542586",
    "Los siete núcleos vuelven a latir. Dos voces llaman desde las puertas. Una copia perfecta de tu casa flota frente a ti. Solo Solovino sabe cuál es la verdadera.",
  ],
].map(([name, region, boss, color, ground, sky, memory], id) => ({
  id,
  name,
  region,
  boss,
  color,
  ground,
  sky,
  memory,
}));
export const portal = [0, -15.4];
export const isRealm = (p) => p.area === "lab" || p.area?.startsWith("rift");
export const realmId = (p) =>
  p.area === "lab" ? 0 : isRealm(p) ? Number(p.area.slice(4)) : 0;
export const place = (p) =>
  p.area === "lab"
    ? "Laboratorio secreto · Tierra"
    : isRealm(p)
      ? worlds[realmId(p)].name
      : p.area === "home"
        ? "Casa · Tierra"
        : "Lumaria · Tierra";
export const animals = [
  ["Nubín", "nube", -6, 10, "#d6efff"],
  ["Brin", "liebre", -12, 6, "#ffd1bc"],
  ["Lumo", "zorro", -14, -1, "#fa864b"],
  ["Pompón", "búho", -11, -9, "#b8afff"],
  ["Tilo", "ciervo", -5, -13, "#ba8248"],
  ["Chispa", "liebre", 4, -13, "#ffe365"],
  ["Coral", "zorro", 12, -9, "#ff8774"],
  ["Musgo", "ciervo", 15, 0, "#8ec96a"],
  ["Nimbo", "búho", 12, 6, "#86dbee"],
  ["Mora", "nube", 6, 10, "#ba87ed"],
].map(([name, species, x, z, color]) => ({ name, species, x, z, color }));
export const tracks = [
  [
    [0, 6],
    [-5, 0],
    [-7, -7],
    [0, -12],
    [9, -8],
    [12, 0],
    [8, 8],
  ],
  [
    [0, 6, 0],
    [-6, 0, 1],
    [-9, -8, 0],
    [0, -13, 1],
    [10, -9, 0],
    [13, 0, 1],
    [8, 9, 0],
  ],
  [
    [0, 5, 1],
    [-7, -2, 1],
    [-2, -9, 1],
    [7, -7, 1],
    [10, 2, 1],
  ],
  [
    [0, 7],
    [-7, 4],
    [-10, -5],
    [0, -12],
    [11, -7],
    [9, 5],
  ],
  [
    [0, 7],
    [-8, 1],
    [-12, -6],
    [0, -11],
    [10, -4],
    [12, 6],
    [3, 9],
  ],
  [
    [0, 6, 1],
    [7, 0],
    [6, -8, 1],
    [-5, -10],
    [-12, -3, 1],
    [-8, 8],
  ],
  [
    [0, 7],
    [-9, 2],
    [1, -8],
    [10, -3],
    [-4, 2],
    [6, 10],
  ],
];
export const seals = [
  [-9, 1],
  [0, -9],
  [9, 1],
];
export const glyphs = ["Luna", "Sol", "Estrella"];
export const codes = [
  [1, 0, 2],
  [2, 1, 0],
  [0, 2, 1],
  [2, 0, 1],
  [1, 2, 0],
  [0, 1, 2],
  [2, 1, 0],
];
// Coordinates, verbs and dialogue are shared by the map, prompts and the simulation.
const mission = (version, kind, x, z, label, action, story) => ({
  version,
  kind,
  x,
  z,
  label,
  action,
  story,
});
const boss = (id) =>
  mission(
    ["1.9", "2.10", "3.10", "4.4", "4.9", "Eco", "Eco"][id],
    "boss",
    0,
    -5,
    worlds[id].boss,
    (id === 0 ? "Invocar a " : "Desafiar a ") + worlds[id].boss,
    worlds[id].memory,
  );
const collect = (version, x, z, label, action, story, items) => ({
  ...mission(version, "collect", x, z, label, action, story),
  items,
});
export const quests = [
  [
    mission(
      "1.2",
      "meteor",
      0,
      7,
      "El meteorito",
      "Escuchar a Noxu",
      "«Yo no pedí que abrieran la puerta». Noxu sale del cráter con la punta de la cola quemada. «Falta el minuto entre las 7:07 y las 7:08. Si no lo encontramos, esta mañana se repetirá para siempre».",
    ),
    mission(
      "1.3",
      "bracelet",
      -6,
      2,
      "Brazalete dimensional",
      "Ponerte el brazalete",
      "Una pulsera se ajusta a tu muñeca. Tiene siete huecos. Noxu te enseña a saltar de nuevo en el aire y a descargar la energía de los pulsos durante una batalla.",
    ),
    mission(
      "1.4",
      "shop",
      -12,
      7,
      "El taller del valle",
      "Comprar el motor · 5 Elyx",
      "El mecánico te presta su aeromoto. «Con ese motor puedes cruzar la carretera antes de que el valle se repita. Trae los siete fragmentos que flotan en los aros».",
    ),
    mission(
      "1.5",
      "ride",
      0,
      13,
      "Ruta de los fragmentos",
      "Subir a la aeromoto",
      "Los siete trozos se pegan a la mochila. El último lleva escrito «Laboratorio del reloj». ¿Por qué tiene una huella del tamaño de la de Solovino?",
    ),
    mission(
      "1.6",
      "craft",
      11,
      9,
      "Forja de Nexorbs",
      "Forjar 10 Nexorbs",
      "Fabricaste diez esferas con los siete fragmentos. Los animales del valle quedaron fuera del tiempo. Acércate a cada uno y usa una esfera para sacarlo del bucle.",
    ),
    mission(
      "1.7",
      "catch",
      0,
      0,
      "Rescata a las 10 criaturas",
      "Lanzar Nexorb",
      "¡Los diez están a salvo! Cada animal recuerda una nota. Al cantarlas juntos, el brazalete revela coordenadas en el extremo noreste de Lumaria. Regresa a la ciudad y busca el laboratorio secreto detrás de los almacenes.",
    ),
    mission(
      "1.8",
      "lock",
      0,
      -13,
      "Laboratorio abandonado",
      "Activar los sellos del laboratorio",
      "El registro dice «Orden real. Detener los relojes y culpar al guardián». Kronex protegía a los animales que acabas de salvar. Rompe su armadura para liberarlo.",
    ),
    boss(0),
    mission(
      "1.10",
      "gate",
      0,
      -14,
      "Portal a Drakoria",
      "Regresar a los portales de Lumaria",
      "La primera llave despierta. Una campana responde desde el otro lado.",
    ),
  ],
  [
    mission(
      "2.1",
      "banner",
      0,
      6,
      "La puerta del alba",
      "Alzar el estandarte",
      "Un dragón cruza por encima de tu cabeza. A sus pies cae un trozo de la misma cinta que llevaba Kronex. Una muchacha de armadura azul te llama desde la muralla.",
    ),
    mission(
      "2.2",
      "lysera",
      -8,
      1,
      "La princesa guerrera",
      "Hablar con Lysera",
      "«Soy Lysera. Mi padre prohibió volar sobre el palacio desde que se paró el reloj. Flaryx intentó avisarme, pero le pusieron tres cadenas de sombra. Usa el brazalete».",
    ),
    mission(
      "2.3",
      "dragon",
      -11,
      -7,
      "Libera a Flaryx",
      "Romper las cadenas",
      "Flaryx toca una Nexorb vacía con la nariz y acepta entrenar contigo. Salta a través de los aros del cielo para encontrar la primera pluma de la reina.",
    ),
    mission(
      "2.4",
      "ride",
      0,
      13,
      "Vuelo de entrenamiento",
      "Montar a Flaryx",
      "Una pluma encendida cae en tus manos. Flaryx tiembla de emoción. Llévala al altar para que pueda desplegar sus alas de fuego.",
    ),
    mission(
      "2.5",
      "evolve",
      12,
      5,
      "La llama antigua",
      "Evolucionar a Flaryx",
      "Flaryx ha evolucionado. Ahora tu descarga hace más daño. En una de sus alas brilla el escudo del gremio.",
    ),
    mission(
      "2.6",
      "guild",
      10,
      -5,
      "Gremio de aventureros",
      "Ingresar en el gremio",
      "El gremio te entrega el sello de tu rango. Para entrar al torneo debes recuperar la espada del alba. La guardan en la mazmorra detrás del castillo.",
    ),
    mission(
      "2.7",
      "lock",
      0,
      -14,
      "Mazmorra de los ecos",
      "Abrir la mazmorra",
      "¡Conseguiste la espada del alba! Ahora tus pulsos hacen el doble de daño. Tu descarga atraviesa los escudos. En el filo hay una inscripción. «El séptimo caballero lleva la prueba».",
    ),
    mission(
      "2.8",
      "knight",
      0,
      -4,
      "Torneo de los siete",
      "Entrar al torneo",
      "El último caballero se quita el casco. ¡Es Lysera! Te ofrece el sello del rey. «Compáralo con el que usaron para darle la orden a Kronex».",
    ),
    mission(
      "2.9",
      "king",
      0,
      -13,
      "La traición del rey",
      "Examinar la orden",
      "El rey ha firmado la orden para robar el minuto de la Tierra. «Perdóname, Lysera. Me prometieron que te volvería a ver». La princesa lo mira, desconcertada. La respuesta está en los ecos de los otros mundos.",
    ),
    boss(1),
  ],
  [
    mission(
      "3.1",
      "station",
      0,
      8,
      "Estación Astralyon",
      "Activar la estación",
      "Astrox intercepta una llamada de auxilio desde una luna. La estación está abandonada y los Xelorianos necesitan un piloto.",
    ),
    mission(
      "3.2",
      "ship",
      -11,
      7,
      "Hangar de naves",
      "Elegir una nave",
      "La nave está lista. Tus nuevos propulsores te llevarán a los tres satélites.",
    ),
    mission(
      "3.3",
      "ride",
      0,
      13,
      "Órbita de las lunas",
      "Pilotar la nave",
      "Has cartografiado las lunas y localizado tres especies desconocidas.",
    ),
    collect(
      "3.4",
      0,
      0,
      "Especies extraterrestres",
      "Rescatar",
      "Las tres criaturas recuerdan la posición de una base orbital.",
      [
        ["Lunaris", -12, 3, "#91ddff"],
        ["Nebulín", 9, -6, "#c897ff"],
        ["Cometa", 8, 10, "#ffbe78"],
      ],
    ),
    collect(
      "3.5",
      0,
      0,
      "Construye la base",
      "Instalar módulo",
      "La base vuelve a funcionar: antena, generador y refugio enlazados.",
      [
        ["Antena", -12, -8, "#78f1ff"],
        ["Generador", 11, -8, "#ffd47d"],
        ["Refugio", -8, 10, "#c9c2ff"],
      ],
    ),
    mission(
      "3.6",
      "xelorian",
      11,
      3,
      "Embajador Xelorian",
      "Hablar con Elar",
      "«Omega-X no es nuestro enemigo. Algo reescribió sus órdenes. Activa la gravedad para alcanzar la nave perdida».",
    ),
    mission(
      "3.7",
      "ride",
      0,
      13,
      "Gravedad de Astrox",
      "Entrenar saltos orbitales",
      "Astrox estabiliza la gravedad y detecta una nave en la oscuridad.",
    ),
    mission(
      "3.8",
      "lock",
      0,
      -13,
      "Nave abandonada",
      "Descifrar la consola",
      "Los registros muestran que alguien usó la voz de Noxu para engañar al rey.",
    ),
    mission(
      "3.9",
      "zarkhion",
      0,
      -5,
      "La aparición de Zarkhion",
      "Escuchar la transmisión",
      "Una silueta de sombra aparece. «Yo soy Zarkhion. No encontraréis la verdad». Omega-X se activa para proteger la señal.",
    ),
    boss(2),
  ],
  [
    mission(
      "4.1",
      "station",
      0,
      8,
      "Entrada a Cryonix",
      "Calentar el brazalete",
      "La aldea está congelada. Crywolf te guía hacia las luces azules de la ciudad.",
    ),
    collect(
      "4.2",
      0,
      0,
      "Ciudad congelada",
      "Activar faro",
      "Los faros de hielo iluminan las casas. Los habitantes vuelven a reconocer los caminos.",
      [
        ["Faro norte", 0, -13, "#9eeaff"],
        ["Faro oeste", -12, 2, "#80d6ff"],
        ["Faro este", 12, 2, "#d4f8ff"],
      ],
    ),
    collect(
      "4.3",
      0,
      0,
      "Criaturas de hielo",
      "Rescatar",
      "Crywolf y sus amigos han recuperado el reflejo perdido. Glacior protege la última puerta.",
      [
        ["Crywolf", -10, -7, "#d9f6ff"],
        ["Copín", 9, 8, "#8cbeef"],
        ["Bruma", -9, 9, "#a6edec"],
      ],
    ),
    boss(3),
  ],
  [
    mission(
      "4.5",
      "station",
      0,
      8,
      "Entrada a Aquarion",
      "Activar la escafandra",
      "Aquaris crea una burbuja de aire. Debajo de la arena se ve una antigua ciudad.",
    ),
    mission(
      "4.6",
      "ride",
      0,
      13,
      "La expedición submarina",
      "Subir al submarino",
      "Las burbujas recargan el tanque del submarino. Has descubierto las ruinas de los navegantes.",
    ),
    mission(
      "4.7",
      "xelorian",
      10,
      -5,
      "Ciudad sumergida",
      "Hablar con el guardián coral",
      "«Somos los coralinos. Abyssor custodia la memoria de Noxu. Rescata a las tres criaturas legendarias».",
    ),
    collect(
      "4.8",
      0,
      0,
      "Criaturas marinas legendarias",
      "Rescatar",
      "Aquaris, Sirenia y Nautil vuelven a cantar. La llamada despierta al leviatán.",
      [
        ["Aquaris", -12, 0, "#49e1db"],
        ["Sirenia", 0, -12, "#f482bc"],
        ["Nautil", 12, 2, "#80a8ff"],
      ],
    ),
    boss(4),
  ],
  [
    mission(
      "Eco",
      "ride",
      0,
      12,
      "Las grietas de lava",
      "Cruzar la caldera",
      "La lava deja al descubierto un sello bajo los pies de Magmorth. Tiene siete puntas y una grieta.",
    ),
    boss(5),
  ],
  [
    mission(
      "Eco",
      "lock",
      0,
      7,
      "Las voces del vacío",
      "Oír el último eco",
      "La voz falsa suena idéntica a la tuya. Cuando Solovino ladra, el eco enmudece. Zarkhion aparece al fin.",
    ),
    boss(6),
  ],
];
export const fights = [
  ["Kronex", "Engranajes", "spot", "beam", 32],
  ["Vorthak", "Llamarada", "beam", "wave", 52],
  ["Omega-X", "Órbita láser", "cross", "spot", 60],
  ["Glacior", "Avalancha", "wave", "cross", 68],
  ["Abyssor", "Marea negra", "spot", "wave", 72],
  ["Magmorth", "Río de fuego", "beam", "cross", 80],
  ["Zarkhion", "Desgarro", "cross", "wave", 96],
];
export const challenges = [
  "Conduce por los aros y recupera los fragmentos.",
  "Vuela hacia los aros. Salta para subir y deja de pulsar para bajar.",
  "Usa los saltos de baja gravedad para cruzar los aros altos.",
  "Activa los tres símbolos por orden. Cuidado al deslizarte.",
  "Cruza cada burbuja para recuperar oxígeno antes de que se agote.",
  "Salta en los aros altos y evita las erupciones bajo tus pies.",
  "Encuentra los símbolos en la oscuridad y libera el último recuerdo.",
];
export function migrate(p) {
  p.journey ??= {
    cores: 0,
    progress: [0, 0, 0, 0, 0, 0, 0],
    animals: [],
    records: {},
    choice: "",
    homecoming: false,
  };
  const j = p.journey;
  if (j.edition !== 49) {
    for (let id of [2, 3, 4]) {
      const previous = j.progress[id] || 0;
      j.progress[id] =
        j.cores > id
          ? quests[id].length
          : previous === 1
            ? quests[id].length - 1
            : 0;
    }
    if (j.progress[0] >= 6 && j.progress[0] < 8 && p.area === "rift0") {
      p.area = "town";
      p.x = 0;
      p.z = 13.4;
    }
    j.edition = 49;
  }
  j.collect ??= {};
  j.ship ??= -1;
  return j;
}
export const currentQuest = (p) =>
  quests[realmId(p)][p.journey?.progress[realmId(p)] || 0];
export const cores = (p) => p?.journey?.cores || 0;
export const isOpen = (p, id) =>
  Number.isInteger(id) && id >= 0 && id < 7 && id <= cores(p);
export const clockComplete = (p) => !!p.journey?.homecoming;
export function routeName(p) {
  if (!isRealm(p)) return place(p);
  const q = currentQuest(p);
  return q ? q.version + " · " + q.label : place(p) + " · Núcleo recuperado";
}

export const storeDoor = [9.5, 7.5];
export const parking = [
  [-1.55, 10.2],
  [4.71, 5.5],
];
export const vehicleNames = ["Moto", "Carro"];
export const cargoStops = [
  [34, 12],
  [12, 34],
  [-34, -12],
  [12, -34],
  [-60, 67],
  [96, 65],
  [60, -82],
  [-96, -63],
  [132,-157],[-180,155],[132,203],[-204,-180],[204,180],[-228,198]
];
export const shopItems = [
  ["Pan de miel", 5, "Un pan para recuperar salud."],
  ["Poción roja", 9, "Recupera toda tu salud al instante."],
  ["Amuleto de ámbar", 28, "Un escudo extra en cada combate."],
  ["Pintura de aurora", 18, "Pinta de turquesa tu carro y tu moto."],
  ["Merienda Aurora", 9, "Dos panes de miel."],
  ["Motor Nova", 30, "18 % más de velocidad en tus vehículos."],
  ["Kit de taller", 12, "Herramientas de colección para reparar el vehículo."],
];
export const dist2 = (p, pos) => Math.hypot(p.x - pos[0], p.z - pos[1]);
export function wild(i, t) {
  const a = animals[i];
  return [
    a.x + 0.65 * Math.sin(0.72 * t + i),
    a.z + 0.58 * Math.cos(0.72 * t + i),
  ];
}
