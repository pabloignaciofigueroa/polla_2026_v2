/**
 * 16 sedes Mundial 2026 — USA / Canadá / México.
 */

export interface Stadium {
  id: string;
  name: string;
  city: string;
  country: "USA" | "CAN" | "MEX";
  capacity: number;
}

export const STADIUMS: Stadium[] = [
  { id: "ATL", name: "Mercedes-Benz Stadium", city: "Atlanta", country: "USA", capacity: 75000 },
  { id: "BOS", name: "Gillette Stadium", city: "Boston", country: "USA", capacity: 70000 },
  { id: "DAL", name: "AT&T Stadium", city: "Dallas", country: "USA", capacity: 80000 },
  { id: "HOU", name: "NRG Stadium", city: "Houston", country: "USA", capacity: 72000 },
  { id: "KCY", name: "Arrowhead Stadium", city: "Kansas City", country: "USA", capacity: 76000 },
  { id: "LAX", name: "SoFi Stadium", city: "Los Ángeles", country: "USA", capacity: 70000 },
  { id: "MIA", name: "Hard Rock Stadium", city: "Miami", country: "USA", capacity: 65000 },
  { id: "NYC", name: "MetLife Stadium", city: "Nueva York / NJ", country: "USA", capacity: 82500 },
  { id: "PHL", name: "Lincoln Financial Field", city: "Filadelfia", country: "USA", capacity: 69000 },
  { id: "SFO", name: "Levi's Stadium", city: "Bay Area", country: "USA", capacity: 68500 },
  { id: "SEA", name: "Lumen Field", city: "Seattle", country: "USA", capacity: 69000 },
  { id: "TOR", name: "BMO Field", city: "Toronto", country: "CAN", capacity: 45500 },
  { id: "VAN", name: "BC Place", city: "Vancouver", country: "CAN", capacity: 54500 },
  { id: "GDL", name: "Estadio Akron", city: "Guadalajara", country: "MEX", capacity: 48000 },
  { id: "MTY", name: "Estadio BBVA", city: "Monterrey", country: "MEX", capacity: 53500 },
  { id: "MEX", name: "Estadio Azteca", city: "Ciudad de México", country: "MEX", capacity: 87000 },
];

export function getStadium(id: string): Stadium | undefined {
  return STADIUMS.find((s) => s.id === id);
}

export function getStadiumImagePath(id: string): string {
  return `/stadiums/${id.toLowerCase()}.jpg`;
}
