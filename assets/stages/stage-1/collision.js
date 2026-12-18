// Nowa mapa kolizji poziomu 1.
// Wszystkie wartości podajemy w metrach:
// start/end = początek i koniec odcinka wzdłuż planszy,
// height = wysokość platformy nad/pod poziomem 0.
export const STAGE_1_COLLISION = {
  surfaces: [
    { id: "platform-1", start: 0, end: 34, height: -1 },
    { id: "platform-2", start: 39, end: 56, height: -1 },
    { id: "platform-3", start: 56, end: 61, height: -0.5 },
    { id: "platform-4", start: 58, end: 67, height: 2.5 },
    { id: "platform-5", start: 63, end: 76, height: 1.5 },
    { id: "platform-6", start: 69, end: 83, height: 2.1 },
    // Odcinki 7-10: wstępne odczytanie kolejnych półek terenu z panoramy.
    { id: "platform-7", start: 83, end: 96, height: 1.5 },
    { id: "platform-8", start: 96, end: 108, height: -1 },
    { id: "platform-9", start: 108, end: 122, height: 2.5 },
    { id: "platform-10", start: 122, end: 138, height: 1.5 }
  ]
};
