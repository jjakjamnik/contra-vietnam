// Plansza 1: Pustynna Burza (2928 × 208 px).
// Skala metrowki: 10 px obrazu = 1 m gry.
// Wysokość liczona względem głównej drogi (0 m): plus = wyżej, minus = niżej.
// Tymczasowo zostawiamy bezpieczną linię 0 m na całej długości;
// będziemy ją dzielić i zastępować dokładnymi odcinkami po pomiarach użytkownika.
export const STAGE_1_COLLISION = {
  imageWidth: 2928,
  imageHeight: 208,
  surfaces: [
    { id: "main-route-temporary", start: 0, end: 2928, height: 0 }
  ]
};
