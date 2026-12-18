// Nowa mapa kolizji poziomu 1.
// Wszystkie wartości podajemy w metrach:
// start/end = początek i koniec odcinka wzdłuż planszy,
// height = wysokość platformy nad/pod poziomem 0.
// Stare 48 odcinków zostało usunięte. Zostawiony jest tylko
// tymczasowy odcinek startowy, żeby Bill miał gdzie rozpocząć poziom.
export const STAGE_1_COLLISION = {
  surfaces: [
    { id: "platform-1", start: 0, end: 28, height: 0 }
  ]
};
