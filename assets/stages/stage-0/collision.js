// Testowy układ pierwszych trzech platform podany przez użytkownika.
// X i wysokość są w metrach; przelicznik mapy: 1 m = 10 px obrazu źródłowego.
// Wysokość liczona względem głównej drogi (0 m): plus = wyżej, minus = niżej.
export const STAGE_0_COLLISION = {
  imageWidth: 2928,
  imageHeight: 208,
  surfaces: [
    { id: "platform-1", start: 0, end: 280, height: 20 },
    { id: "platform-2", start: 260, end: 390, height: -20 },
    { id: "platform-3", start: 460, end: 540, height: 40 }
  ]
};
