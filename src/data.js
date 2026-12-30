export const colors = ['#e22e34', '#16c4c9', '#a680f0', '#f59d21', '#1863ce'];
export const hair = ['#252238', '#753b29', '#f5e4c2', '#754493'];
export const heroes = ['Alex', 'Mati', 'Luna', 'Kai', 'Vera', 'Teo'];
export const ranks = [
  ['F', 'Principiante', 1, 10],
  ['E', 'Explorador', 11, 20],
  ['D', 'Combatiente', 21, 35],
  ['C', 'Guerrero', 36, 50],
  ['B', 'Élite', 51, 75],
  ['A', 'Maestro', 76, 100],
  ['S', 'Legendario', 101, 130],
  ['SS', 'Guardián dimensional', 131, 170],
  ['SSS', 'Soberano del multiverso', 171, 200],
];
export const creatures = [
  [
    'Noxu',
    'Energía dimensional',
    'Lumaria',
    'Paso umbral',
    'Cruza grietas pequeñas dejando un rastro violeta. El cristal de su frente parpadea cuando alguien lo llama desde otro mundo.',
    'Mira el meteorito.',
  ],
  [
    'Flaryx',
    'Fuego',
    'Drakoria',
    'Ascua viva',
    'Usa el calor de su cola para abrir huevos de dragón. Si se emociona, deja huellas humeantes.',
    'Completa la carrera de Bruno.',
  ],
  [
    'Crywolf',
    'Hielo',
    'Cryonix',
    'Senda de hielo',
    'Congela arroyos al pisarlos. Los cristales del lomo guardan el recuerdo de cada camino.',
    'Encuentra el cofre junto al molino.',
  ],
  [
    'Astrox',
    'Energía cósmica',
    'Astralyon',
    'Órbita',
    'Altera la gravedad unos segundos. Sus antenas captan las estrellas que ya se apagaron.',
    'Descifra la señal de Lía.',
  ],
  [
    'Aquaris',
    'Agua',
    'Aquarion',
    'Marea clara',
    'Limpia el agua y crea burbujas de aire. Canta en la profundidad de los arrecifes.',
    'Busca en la fuente de la plaza.',
  ],
  [
    'Voltaris',
    'Electricidad',
    'Ignathor',
    'Rayo en cadena',
    'Guía las tormentas con sus alas de oro. Solo aterriza cuando se apaga el último trueno.',
    'Supera el reto de Inés.',
  ],
];
// Las cartas actúan como recuerdos. Sus ventajas son acumulativas.
export const perks = [
  'El eco de Noxu te acompaña y revela todos los cofres de Lumaria.',
  'Corres un 20 % más rápido, incluso al intentar batir tu récord.',
  'Un escudo de hielo te protege del primer golpe en cada reto de sombras.',
  'Atraes las monedas de Elyx en un radio de 2,5 metros.',
  'Cada pan recupera hasta 60 de salud en lugar de 40.',
  'Tu guante lanza tres pulsos en el tiempo que antes tardaba en lanzar dos.',
];
export const chapters = [
  [
    'El despertar',
    'Casa, personaje y ciudad de Lumaria|Meteorito y encuentro con Noxu|Brazalete dimensional|Tiendas, Elyx e inventario|Vehículos y carreteras|Fabricación de Nexorbs|Captura de diez criaturas|Laboratorio abandonado|Kronex, el guardián mecánico|Primer núcleo y portal a Drakoria',
  ],
  [
    'La profecía de los dragones',
    'Drakoria|Encuentro con la princesa Lysera|Entrenamiento de dragones|Monturas voladoras|Evoluciones|Gremio y rangos|Mazmorras y armas encantadas|Torneo de los siete caballeros|La traición del rey|Vorthak y el segundo núcleo',
  ],
  [
    'Más allá de las estrellas',
    'Astralyon|Taller de naves|Planetas y lunas|Especies extraterrestres|Bases espaciales|Los Xelorianos|Poderes gravitacionales|La nave abandonada|Aparece Zarkhion|Omega-X y el tercer núcleo',
  ],
  [
    'Los reinos olvidados',
    'Cryonix|Ciudades congeladas|Criaturas de hielo|Glacior y el cuarto núcleo|Aquarion|Exploración en submarino|La civilización sumergida|Criaturas marinas legendarias|El leviatán Abyssor|Origen de Noxu y quinto núcleo',
  ],
  [
    'El fin del multiverso',
    'Ignathor|Armaduras míticas y fuego|Fusión de criaturas|Magmorth y sexto núcleo|Zarkhion une las dimensiones|Invasión dimensional|Nullex|Evolución definitiva de Noxu|Zarkhion y el séptimo núcleo|Tres finales y Nueva Partida+',
  ],
];
export const neighbors = [
  {
    name: 'Lía',
    job: 'Astrónoma',
    x: 2.4,
    z: 8.4,
    face: 'lia',
    task: 'Repite la señal',
    trial: 'Escuchar la señal',
    intro:
      '¡Tu perro oye lo mismo que yo! Hay tres estrellas llamando desde el otro lado del cielo. ¿Puedes repetir sus destellos?',
    hint: 'Toca los cristales en el orden en que se iluminan.',
    after:
      'Eso que oímos era un mensaje. Dice «¡Abran la puerta!». Pero la señal viene de una estrella que se apagó hace doce mil años.',
    clue: 'Una voz pide que abras una puerta.',
    card: 3,
  },
  {
    name: 'Bruno',
    job: 'Relojero',
    x: -10.2,
    z: 1.3,
    face: 'bruno',
    task: 'Corre entre los aros',
    trial: 'Empezar la carrera',
    intro:
      'Los relojes se pararon a las 7:07. La última vez que pasó, un pueblo entero desapareció. ¡Corre por los aros para volver a darles cuerda!',
    hint: 'Cruza 6 aros dorados antes de que el reloj se detenga. Salta cuando estén altos.',
    after:
      '¡Tic, tac! Ya se mueven… ¡Al revés! El reloj de la plaza está contando cuánto falta para que algo choque con la montaña.',
    clue: 'El reloj cuenta hacia atrás.',
    card: 1,
  },
  {
    name: 'Inés',
    job: 'Guardabosques',
    x: 11.5,
    z: -4.2,
    face: 'ines',
    task: 'Disipa las sombras',
    trial: 'Probar el pulso',
    intro:
      'Solovino encontró huellas que terminan en el aire. De allí salieron estas sombras. Prueba mi guante de luz y protégelo.',
    hint: 'Acércate y lanza dos pulsos por sombra. El guante apunta por ti. Sal de los círculos rojos antes de que estallen.',
    after:
      'Mira lo que escondían. Es un cristal con siete caras y una marca de garra. ¡Tu mochila tiene esa misma marca!',
    clue: 'Un cristal con siete caras.',
    card: 5,
  },
];
export const hoops = [
  [-6.8, 1.2, 0],
  [-4, 5, 0],
  [0.5, 5, 1],
  [5, 4, 0],
  [6, -1, 1],
  [3, -5, 0],
];
export const shades = [
  [10, -8],
  [15, -6],
  [11, 0],
  [7, -4],
  [15, -1],
];
export const chests = [
  [-19, -14],
  [18, 13],
  [-16, 10],
];
export const coins = [
  [0, 13],
  [0, 10],
  [0, 6],
  [0, 3],
  [-4, 0],
  [-7, 0],
  [4, 0],
  [7, 0],
  [0, -4],
  [0, -7],
  [0, -10],
  [0, -13],
  [-10, 6],
  [-14, 6],
  [-18, 6],
  [-18, 2],
  [-18, -3],
  [-18, -8],
  [9, -6],
  [13, -6],
  [16, -6],
  [18, 0],
  [18, 5],
  [18, 9],
];
export const gate = [0, 16.3];
export const exit = [0, -5.3];
export const level = (p) => Math.min(200, 1 + Math.floor(p.xp / 100));
export const rank = (p) => ranks.find((r) => level(p) <= r[3]);
export const defaults = { music: true, fx: true, quality: 'auto', touch: 'auto', motion: true, sens: 1 };
export const newHero = () => ({ name: 'Alex', scarf: 0, hair: 0, look: 0, skin: 0 });
export function fresh(avatar) {
  return {
    version: 1,
    avatar,
    area: 'home',
    x: -2.6,
    z: 2.35,
    yaw: 0,
    time: 0,
    coins: [],
    chests: [],
    cards: [],
    done: [],
    xp: 0,
    money: 15,
    hp: 100,
    food: 2,
    pantry: false,
    met: false,
    end: false,
    record: null,
    paw: false,
  };
}
export function newPlus(old){
  const p=fresh({...old.avatar});
  p.money=old.money;p.xp=old.xp;p.cards=[...old.cards];p.paw=!!old.paw;p.food=Math.max(2,old.food);
  const j=old.journey;
  p.journey={edition:510,cores:0,progress:[0,0,0,0,0,0,0],animals:[],records:{},
    cycle:(j.cycle||0)+1,collect:{},homecoming:false,post:0,choice:"",
    amber:!!j.amber,paint:!!j.paint,engine:!!j.engine,repair:!!j.repair,
    armor:!!j.armor,evolved:!!j.evolved,sword:!!j.sword,
    fusion:j.fusion,noxuFinal:!!j.noxuFinal,ship:-1};
  return p;
}
export const controls = [
  ['Moverse', 'W A S D o flechas', 'Palanca izquierda', 'Palanca izquierda'],
  ['Correr', 'Mayús', 'Llevar al borde o pulsar L3', 'Llevar al borde'],
  ['Mirar', 'Arrastrar o Q / E', 'Palanca derecha', 'Arrastrar la pantalla'],
  ['Saltar', 'Espacio', 'A', 'Salto'],
  ['Interactuar', 'F o Intro', 'A cerca del objetivo', 'Botón dorado'],
  ['Pulso de luz', 'J o clic', 'RT', 'Rayo'],
  ['Apuntar', 'Mantener K', 'Mantener LT', 'Mantener mira'],
  ['Usar objeto', 'H', 'LB', 'Desde la mochila'],
  ['Cambiar objeto', 'R', 'RB', 'Desde la mochila'],
  ['Seguir a Solovino', 'G', 'Cruceta arriba', 'Huella'],
  ['Mochila', 'I', 'X', 'Retrato'],
  ['Misiones', 'M', 'Y', 'Objetivo'],
  ['Mapa', 'Tab', 'Vista o cruceta derecha', 'Mapa'],
  ['Dimensiones', 'P', 'Menú y Dimensiones', 'Pausa y Dimensiones'],
  ['Vehículo / bajar', 'F', 'A', 'Botón de acción'],
  ['Descarga', 'F tras cinco aciertos', 'A tras cinco aciertos', 'Botón dorado'],
  ['Pausa / volver', 'Esc', 'Menú / B', 'Pausa / atrás'],
];
