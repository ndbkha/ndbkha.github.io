// One outline for the header mark and the solid letter, in a 100-unit square.
export const outline = [
  [0, 0],
  [29, 0],
  [29, 41],
  [64, 0],
  [99, 0],
  [59, 45],
  [100, 100],
  [64, 100],
  [39, 65],
  [29, 76],
  [29, 100],
  [0, 100],
];

export const logoClip =
  "polygon(" + outline.map(([x, y]) => x + "% " + y + "%").join(",") + ")";

