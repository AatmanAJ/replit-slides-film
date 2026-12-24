import type { Stage } from "../engine/stage.ts";

/** Corner radius of a stroke's cut end, in thousandths of the type size. */
const SOFT = 13;

/** A plain upright stroke, or the dot of the "i". */
function bar(left: number, top: number, right: number, bottom: number): Path2D {
  const path = new Path2D();
  path.roundRect(left, top, right - left, bottom - top, SOFT);
  return path;
}

/**
 * The name as the logotype draws it: heavier than the headline face, with barely softened corners and an R on a straight
 * leg. Outlines in thousandths of the type size, from the start of the word and its baseline.
 */
const PIECES: readonly Path2D[] = [
  // R
  new Path2D(
    "M66,-697Q66,-710 79,-710L390,-710C504,-707 603,-651 606,-526C607,-454 567,-384 481,-352" +
    "C567,-332 593,-248 593,-172L593,-14Q593,-1 580,-1L483,-1Q470,-1 470,-14L470,-166C469,-262 434,-293 339,-294" +
    "L190,-294L190,-14Q190,-1 177,-1L79,-1Q66,-1 66,-14Z" +
    "M190,-607L190,-400L350,-400C420,-401 479,-424 479,-504C478,-589 411,-607 339,-607Z",
  ),
  // e
  new Path2D(
    "M780,-221C784,-133 838,-75 907,-74C970,-73 1006,-104 1022,-150Q1026,-160 1037,-160L1120,-160Q1138,-160 1133,-143" +
    "C1074,67 717,80 666,-182C657,-229 657,-281 669,-328C733,-574 1110,-589 1139,-278Q1141,-256 1141,-234" +
    "Q1141,-221 1128,-221ZM780,-304L1021,-304C1012,-382 965,-422 907,-423C840,-424 788,-378 780,-304Z",
  ),
  // p
  new Path2D(
    "M1217,-481Q1217,-494 1230,-494L1319,-494Q1332,-494 1332,-481L1332,-430C1350,-460 1373,-477 1397,-489" +
    "C1453,-518 1522,-516 1579,-492C1779,-406 1753,4 1492,15C1430,17 1368,-3 1332,-66L1332,192Q1332,205 1319,205" +
    "L1230,205Q1217,205 1217,192ZM1484,-77C1573,-95 1596,-195 1591,-273C1585,-360 1525,-434 1431,-416" +
    "C1344,-399 1320,-291 1328,-217C1336,-138 1396,-58 1484,-77Z",
  ),
  // l
  bar(1791, -710, 1906, -1),
  // i, dot
  bar(2007, -665, 2121, -551),
  // i, stem
  bar(2007, -489, 2121, 3),
  // t
  new Path2D(
    "M2284,-645Q2284,-658 2297,-658L2387,-658Q2400,-658 2400,-645L2400,-484L2503,-484Q2516,-484 2516,-471L2516,-406" +
    "Q2516,-393 2503,-393L2400,-393L2400,-161C2401,-106 2414,-85 2471,-84L2496,-84Q2509,-84 2509,-71L2509,3" +
    "Q2509,16 2496,16L2449,17C2330,20 2284,-41 2284,-155L2284,-393L2190,-393Q2177,-393 2177,-406L2177,-471" +
    "Q2177,-484 2190,-484L2284,-484Z",
  ),
];

/** Draws the name with its baseline at `y`. `below` says how far under its place each piece is, or null if it is not there yet. */
export function drawName(
  stage: Stage, x: number, y: number, size: number, color: string, below: (piece: number) => number | null = () => 0,
): void {
  for (const [index, piece] of PIECES.entries()) {
    const dy = below(index);
    if (dy !== null) stage.within({ x, y: y + dy, scale: size / 1000 }, () => stage.fill(piece, color));
  }
}
