// Plansza 1: Pustynna Burza (2928 × 208 px).
// Współrzędne wpisujemy w metrach; 1 m = 10 px obrazu źródłowego.
// Wysokość z rozpiski mnożymy ×4: np. +1 = +4 m gry. W danych 1 m gry = 10 px źródłowych.
// Platformy mogą się nakładać — są to osobne, równoległe powierzchnie terenu.
export const STAGE_1_COLLISION = {
  imageWidth: 2928,
  imageHeight: 208,
  surfaces: [
    { id: "platform-1", start: 0, end: 280, height: 0 },
    { id: "platform-2", start: 140, end: 200, height: -80 },
    { id: "platform-3", start: 300, end: 700, height: 0 },
    { id: "platform-4", start: 340, end: 520, height: -40 },
    { id: "platform-5", start: 220, end: 440, height: 80 },
    { id: "platform-6", start: 780, end: 1020, height: 0 },
    { id: "platform-7", start: 1040, end: 1060, height: 0 },
    { id: "platform-8", start: 1080, end: 1100, height: 0 },
    { id: "platform-9", start: 220, end: 360, height: 40 },
    { id: "platform-10", start: 680, end: 780, height: -40 }
  ]
};
