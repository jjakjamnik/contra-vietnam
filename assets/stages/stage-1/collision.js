// Plansza 1: Pustynna Burza (2928 × 208 px).
// Współrzędne wpisujemy w metrach; 1 m = 10 px obrazu źródłowego.
// Wysokość i X mają tę samą skalę: 1 m = 10 px obrazu źródłowego. Bez dodatkowych mnożników.
// Nowa mapa kolizji — numeracja platform od początku.
export const STAGE_1_COLLISION = {
  imageWidth: 2928,
  imageHeight: 208,
  surfaces: [
    { id: "platform-1", start: 0, end: 280, height: 0 },
    { id: "platform-2", start: 360, end: 800, height: 0 },
    { id: "platform-3", start: 840, end: 1220, height: 0 },
    { id: "platform-4", start: 1260, end: 1300, height: 0 },
    { id: "platform-5", start: 1340, end: 1380, height: 0 },
    { id: "platform-6", start: 1420, end: 1460, height: 0 },
    { id: "platform-7", start: 1500, end: 2000, height: 0 }
  ]
};
