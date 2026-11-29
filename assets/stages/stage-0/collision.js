// Collision surfaces traced from stage-0-desert-5-kolizje.jpg.
// Coordinates are source-image pixels (2928x208). Height is relative to the
// leftmost main route: positive = higher ledge, negative = lower ledge.
export const STAGE_0_COLLISION = {
  imageWidth: 2928,
  imageHeight: 208,
  surfaces: [
    { id: "west-wall-top", start: 0, end: 378, height: 0 },
    { id: "lower-ledge-west", start: 354, end: 489, height: -39 },

    // Bridge deck is walkable although it was not outlined on the collision reference.
    // Its deck connects the two main-route sections at the same playable height.
    { id: "bridge-deck", start: 890, end: 1125, height: 0 },
    { id: "approach-to-bridge", start: 552, end: 953, height: 0 },

    { id: "main-route-east-of-bridge", start: 1125, end: 1471, height: 0 },
    { id: "lower-ledge-east-1", start: 1178, end: 1286, height: -49 },
    { id: "small-ledge-east-1", start: 1543, end: 1608, height: 0 },
    { id: "small-ledge-east-2", start: 1585, end: 1712, height: 22 },
    { id: "raised-rock-platform", start: 1673, end: 1886, height: 66 },
    { id: "raised-rock-step", start: 1700, end: 1790, height: 45 },
    { id: "mid-rock-ledge", start: 1800, end: 1878, height: 22 },
    { id: "main-rock-path", start: 1805, end: 1878, height: 0 },
    { id: "short-rock-ledge", start: 1892, end: 1985, height: 0 },
    { id: "lower-rock-ledge", start: 1930, end: 2005, height: -31 },
    { id: "watchtower-platform", start: 2070, end: 2258, height: 0 },
    { id: "upper-watchtower-ledge", start: 2160, end: 2262, height: 45 },
    { id: "upper-right-ledge", start: 2317, end: 2415, height: 47 },
    { id: "hangar-approach-lower", start: 2426, end: 2550, height: -39 },
    { id: "hangar-approach", start: 2550, end: 2928, height: -29 }
  ]
};
