/** A closed shape given by its corners, each with its own rounding. */

/** x, y and the radius the corner is rounded by. */
export type Corner = readonly [x: number, y: number, radius: number];

export function roundedPolygon(corners: readonly Corner[]): Path2D {
  const path = new Path2D();
  const [first, second] = corners;
  // Starts halfway along a side, so that every corner is approached along a straight.
  path.moveTo((first[0] + second[0]) / 2, (first[1] + second[1]) / 2);
  for (let i = 1; i <= corners.length; i++) {
    const [x, y, radius] = corners[i % corners.length];
    const [nextX, nextY] = corners[(i + 1) % corners.length];
    path.arcTo(x, y, nextX, nextY, radius);
  }
  path.closePath();
  return path;
}
