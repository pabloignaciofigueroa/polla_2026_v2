export interface Participant {
  id: string;
  name: string;
  alias: string;
  characterId: string;
  initials: string;
  imagePath?: string;
  color: string;
  createdAt: string;
  confirmedAt?: string;
  isLocked: boolean;
}

const createdAt = new Date().toISOString();

export const PARTICIPANTS_MOCK: Participant[] = [
  { id: "p1", name: "Carlos", alias: "El Capitan", characterId: "c1", initials: "CA", imagePath: "/players/carlos.png", color: "#ffd166", createdAt, isLocked: false },
  { id: "p2", name: "Chelo", alias: "El Cerebro", characterId: "c2", initials: "CH", imagePath: "/players/chelo.png", color: "#ff7a1a", createdAt, isLocked: false },
  { id: "p3", name: "Daniel", alias: "El Analista", characterId: "c3", initials: "DA", imagePath: "/players/daniel.png", color: "#00e5ff", createdAt, isLocked: false },
  { id: "p4", name: "Eric", alias: "El Preciso", characterId: "c4", initials: "ER", imagePath: "/players/eric.png", color: "#7c3aed", createdAt, isLocked: false },
  { id: "p5", name: "Gonzalo", alias: "El Estratega", characterId: "c5", initials: "GO", imagePath: "/players/gonzalo.png", color: "#ff3b3b", createdAt, isLocked: false },
  { id: "p6", name: "Humberto", alias: "El Historico", characterId: "c6", initials: "HU", imagePath: "/players/humberto.png", color: "#6ee7b7", createdAt, isLocked: false },
  { id: "p7", name: "Isaias", alias: "El Valiente", characterId: "c7", initials: "IS", imagePath: "/players/isaias.png", color: "#f97316", createdAt, isLocked: false },
  { id: "p8", name: "Luis", alias: "El Maestro", characterId: "c8", initials: "LU", imagePath: "/players/luis.png", color: "#38bdf8", createdAt, isLocked: false },
  { id: "p9", name: "Luis Renato", alias: "El Calculador", characterId: "c9", initials: "LR", imagePath: "/players/luis_renato.png", color: "#a3e635", createdAt, isLocked: false },
  { id: "p10", name: "Marcos", alias: "El Tactico", characterId: "c10", initials: "MA", imagePath: "/players/marcos.png", color: "#fb7185", createdAt, isLocked: false },
  { id: "p11", name: "Narigon", alias: "El Lector", characterId: "c11", initials: "NA", imagePath: "/players/narigon.png", color: "#c084fc", createdAt, isLocked: false },
  { id: "p12", name: "Pancho", alias: "El Comandante", characterId: "c12", initials: "PA", imagePath: "/players/pancho.png", color: "#ffd166", createdAt, isLocked: false },
  { id: "p13", name: "Ratinha", alias: "La Sorpresa", characterId: "c13", initials: "RA", imagePath: "/players/ratinha.png", color: "#facc15", createdAt, isLocked: false },
  { id: "p14", name: "Tanke", alias: "El Fuerte", characterId: "c14", initials: "TA", imagePath: "/players/tanke.png", color: "#6ee7b7", createdAt, isLocked: false },
];
