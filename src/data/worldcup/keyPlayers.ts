/**
 * F06 — Jugadores clave por selección.
 *
 * Data curada para Partido de la Fecha. Sólo nombres públicamente
 * conocidos (figuras consolidadas en sus selecciones nacionales).
 * Equipos sin entry caen al fallback `getKeyPlayers` que devuelve
 * "Por confirmar" — la UI debe respetarlo.
 *
 * Cada entry: 3 jugadores, etiqueta de rol corta (DEL/MED/DEF/POR).
 *
 * NO se incluyen estadísticas inventadas. Solo nombre + rol.
 */

export interface KeyPlayer {
  name: string;
  role: "POR" | "DEF" | "MED" | "DEL";
}

export const KEY_PLAYERS: Record<string, KeyPlayer[]> = {
  // CONMEBOL
  ARG: [
    { name: "Lionel Messi", role: "DEL" },
    { name: "Lautaro Martínez", role: "DEL" },
    { name: "Emiliano Martínez", role: "POR" },
  ],
  BRA: [
    { name: "Vinícius Júnior", role: "DEL" },
    { name: "Rodrygo", role: "MED" },
    { name: "Marquinhos", role: "DEF" },
  ],
  URU: [
    { name: "Federico Valverde", role: "MED" },
    { name: "Darwin Núñez", role: "DEL" },
    { name: "Ronald Araújo", role: "DEF" },
  ],
  COL: [
    { name: "Luis Díaz", role: "DEL" },
    { name: "James Rodríguez", role: "MED" },
    { name: "Jhon Durán", role: "DEL" },
  ],
  ECU: [
    { name: "Moisés Caicedo", role: "MED" },
    { name: "Enner Valencia", role: "DEL" },
    { name: "Piero Hincapié", role: "DEF" },
  ],
  PAR: [
    { name: "Miguel Almirón", role: "MED" },
    { name: "Antonio Sanabria", role: "DEL" },
    { name: "Gustavo Gómez", role: "DEF" },
  ],

  // UEFA
  FRA: [
    { name: "Kylian Mbappé", role: "DEL" },
    { name: "Aurélien Tchouaméni", role: "MED" },
    { name: "William Saliba", role: "DEF" },
  ],
  ENG: [
    { name: "Jude Bellingham", role: "MED" },
    { name: "Harry Kane", role: "DEL" },
    { name: "Bukayo Saka", role: "DEL" },
  ],
  ESP: [
    { name: "Lamine Yamal", role: "DEL" },
    { name: "Rodri Hernández", role: "MED" },
    { name: "Pedri", role: "MED" },
  ],
  GER: [
    { name: "Florian Wirtz", role: "MED" },
    { name: "Jamal Musiala", role: "MED" },
    { name: "Joshua Kimmich", role: "MED" },
  ],
  POR: [
    { name: "Cristiano Ronaldo", role: "DEL" },
    { name: "Bernardo Silva", role: "MED" },
    { name: "Bruno Fernandes", role: "MED" },
  ],
  NED: [
    { name: "Virgil van Dijk", role: "DEF" },
    { name: "Frenkie de Jong", role: "MED" },
    { name: "Cody Gakpo", role: "DEL" },
  ],
  ITA: [
    { name: "Nicolò Barella", role: "MED" },
    { name: "Federico Chiesa", role: "DEL" },
    { name: "Gianluigi Donnarumma", role: "POR" },
  ],
  BEL: [
    { name: "Kevin De Bruyne", role: "MED" },
    { name: "Romelu Lukaku", role: "DEL" },
    { name: "Jérémy Doku", role: "DEL" },
  ],
  CRO: [
    { name: "Luka Modrić", role: "MED" },
    { name: "Joško Gvardiol", role: "DEF" },
    { name: "Andrej Kramarić", role: "DEL" },
  ],
  SUI: [
    { name: "Granit Xhaka", role: "MED" },
    { name: "Manuel Akanji", role: "DEF" },
    { name: "Breel Embolo", role: "DEL" },
  ],
  DEN: [
    { name: "Christian Eriksen", role: "MED" },
    { name: "Pierre-Emile Højbjerg", role: "MED" },
    { name: "Rasmus Højlund", role: "DEL" },
  ],
  POL: [
    { name: "Robert Lewandowski", role: "DEL" },
    { name: "Piotr Zieliński", role: "MED" },
    { name: "Wojciech Szczęsny", role: "POR" },
  ],
  AUT: [
    { name: "Marcel Sabitzer", role: "MED" },
    { name: "David Alaba", role: "DEF" },
    { name: "Marko Arnautović", role: "DEL" },
  ],
  TUR: [
    { name: "Hakan Çalhanoğlu", role: "MED" },
    { name: "Arda Güler", role: "MED" },
    { name: "Kenan Yıldız", role: "DEL" },
  ],

  // CONCACAF
  USA: [
    { name: "Christian Pulisic", role: "DEL" },
    { name: "Weston McKennie", role: "MED" },
    { name: "Tyler Adams", role: "MED" },
  ],
  MEX: [
    { name: "Edson Álvarez", role: "MED" },
    { name: "Hirving Lozano", role: "DEL" },
    { name: "Santiago Giménez", role: "DEL" },
  ],
  CAN: [
    { name: "Alphonso Davies", role: "DEF" },
    { name: "Jonathan David", role: "DEL" },
    { name: "Tajon Buchanan", role: "DEL" },
  ],
  CRC: [
    { name: "Keylor Navas", role: "POR" },
    { name: "Joel Campbell", role: "DEL" },
    { name: "Francisco Calvo", role: "DEF" },
  ],

  // AFC
  JPN: [
    { name: "Takefusa Kubo", role: "MED" },
    { name: "Kaoru Mitoma", role: "DEL" },
    { name: "Wataru Endō", role: "MED" },
  ],
  KOR: [
    { name: "Son Heung-min", role: "DEL" },
    { name: "Kim Min-jae", role: "DEF" },
    { name: "Lee Kang-in", role: "MED" },
  ],
  IRN: [
    { name: "Mehdi Taremi", role: "DEL" },
    { name: "Sardar Azmoun", role: "DEL" },
    { name: "Alireza Jahanbakhsh", role: "MED" },
  ],
  AUS: [
    { name: "Mathew Ryan", role: "POR" },
    { name: "Aaron Mooy", role: "MED" },
    { name: "Mitchell Duke", role: "DEL" },
  ],
  KSA: [
    { name: "Salem Al-Dawsari", role: "MED" },
    { name: "Saud Abdulhamid", role: "DEF" },
    { name: "Firas Al-Buraikan", role: "DEL" },
  ],

  // CAF
  MAR: [
    { name: "Achraf Hakimi", role: "DEF" },
    { name: "Hakim Ziyech", role: "MED" },
    { name: "Youssef En-Nesyri", role: "DEL" },
  ],
  SEN: [
    { name: "Sadio Mané", role: "DEL" },
    { name: "Kalidou Koulibaly", role: "DEF" },
    { name: "Édouard Mendy", role: "POR" },
  ],
  NGA: [
    { name: "Victor Osimhen", role: "DEL" },
    { name: "Ademola Lookman", role: "DEL" },
    { name: "Wilfred Ndidi", role: "MED" },
  ],
  EGY: [
    { name: "Mohamed Salah", role: "DEL" },
    { name: "Mohamed Elneny", role: "MED" },
    { name: "Mohamed Abdel-Monem", role: "DEF" },
  ],
  ALG: [
    { name: "Riyad Mahrez", role: "DEL" },
    { name: "Ismaël Bennacer", role: "MED" },
    { name: "Aïssa Mandi", role: "DEF" },
  ],
};

export function getKeyPlayers(teamId: string): KeyPlayer[] | null {
  return KEY_PLAYERS[teamId] ?? null;
}
