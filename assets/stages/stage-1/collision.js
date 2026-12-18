// Nowa mapa kolizji poziomu 1.
// Wszystkie wartości podajemy w metrach:
// start/end = początek i koniec odcinka wzdłuż planszy,
// height = wysokość platformy nad/pod poziomem 0.
export const STAGE_1_COLLISION = {
  surfaces: [
    { id: "platform-1", start: 0, end: 34, height: -1 },
    { id: "platform-2", start: 39, end: 56, height: -1 },
    { id: "platform-3", start: 56, end: 61, height: 0 }
  ]
};
