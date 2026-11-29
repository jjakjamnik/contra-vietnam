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
    { id: "platform-7", start: 1040, end: 1080, height: 0 },
    { id: "platform-8", start: 1120, end: 1160, height: 0 },
    { id: "platform-9", start: 220, end: 360, height: 40 },
    { id: "platform-10", start: 680, end: 780, height: -40 },
    { id: "platform-11", start: 900, end: 1020, height: 160 },
    { id: "platform-12", start: 940, end: 1120, height: 240 },
    { id: "platform-13", start: 1100, end: 1620, height: 0 },
    { id: "platform-14", start: 820, end: 1000, height: -120 },
    { id: "platform-15", start: 900, end: 1020, height: 160 },
    { id: "platform-16", start: 1240, end: 1400, height: 80 },
    { id: "platform-17", start: 1700, end: 2000, height: 0 },
    { id: "platform-18", start: 1820, end: 1900, height: -80 },
    { id: "platform-19", start: 1340, end: 1400, height: 200 },
    { id: "platform-20", start: 1720, end: 1820, height: -120 }
  ]
};
