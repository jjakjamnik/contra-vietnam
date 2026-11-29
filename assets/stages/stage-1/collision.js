// Plansza 1: Pustynna Burza (2928 × 208 px).
// Współrzędne wpisujemy w metrach; 1 m = 10 px obrazu źródłowego.
// Wysokość względem poziomu 0 m: wartości dodatnie są wyżej, ujemne niżej.
// Platformy mogą się nakładać — są to osobne, równoległe powierzchnie terenu.
export const STAGE_1_COLLISION = {
  imageWidth: 2928,
  imageHeight: 208,
  surfaces: [
    { id: "platform-1", start: 0, end: 280, height: 0 },
    { id: "platform-2", start: 140, end: 200, height: -20 },
    { id: "platform-3", start: 300, end: 700, height: 0 },
    { id: "platform-4", start: 340, end: 520, height: -30 },
    { id: "platform-5", start: 220, end: 440, height: 20 },
    { id: "platform-6", start: 780, end: 1020, height: 0 },
    { id: "platform-7", start: 1040, end: 1060, height: 0 },
    { id: "platform-8", start: 1080, end: 1100, height: 0 },
    { id: "platform-9", start: 220, end: 360, height: 10 },
    { id: "platform-10", start: 560, end: 680, height: 10 }
  ]
};
