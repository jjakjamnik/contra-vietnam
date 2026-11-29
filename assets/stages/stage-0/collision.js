// Collision surfaces traced against stage-0-desert-3.jpg (source-image coordinates).
// Coordinates use source-image pixels. height is relative to the main grass line:
// positive = higher ledge, negative = lower ledge.
export const STAGE_0_COLLISION = {
  imageWidth: 2928,
  imageHeight: 208,
  surfaces: [
    { id: "grass-left", start: 0, end: 780, height: 0 },
    { id: "grass-after-bridge", start: 780, end: 1338, height: 0 },
    { id: "lower-ledge-1", start: 1342, end: 1523, height: -19 },
    { id: "grass-middle", start: 1525, end: 1810, height: 0 },
    { id: "grass-middle-right", start: 1967, end: 2168, height: 0 },
    { id: "raised-bunker-top", start: 2171, end: 2368, height: 42 },
    { id: "grass-right-step", start: 2370, end: 2480, height: -2 },
    { id: "lower-ledge-2", start: 2625, end: 2715, height: -20 },
    { id: "grass-far-right", start: 2717, end: 2928, height: -24 }
  ]
};
