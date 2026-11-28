// Stage 0 collision map. Coordinates are measured in the original 3400x240 panorama.
// "start" and "end" are horizontal image pixels; "height" is the surface height
// above the current baseline, also in image pixels. Add more surfaces to create
// gaps, raised ledges, and platforms.
export const STAGE_0_COLLISION = {
  imageWidth: 3400,
  imageHeight: 240,
  surfaces: [
    { id: "ground-01", start: 0, end: 3400, height: 0 }
  ]
};
