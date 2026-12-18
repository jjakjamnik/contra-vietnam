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
    { id: "platform-6", start: 69, end: 83, height: 2.2 },
    { id: "platform-7", start: 76, end: 86, height: 3.7 },
    { id: "platform-8", start: 61, end: 154, height: -1.05 },
    { id: "platform-9", start: 97, end: 103, height: 1.2 },
    { id: "platform-10", start: 105, end: 151, height: 2.2 }
  ]
};
