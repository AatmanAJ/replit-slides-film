import type { PhotoName } from "../engine/photos.ts";
import type { Stage, TextStyle } from "../engine/stage.ts";
import type { Slide } from "./slide.ts";

const HEADLINE: TextStyle = { font: "deckLight", size: 32.2, tracking: -0.029, color: "#fbffff" };
const TITLE: TextStyle = { font: "deck", size: 10.49, tracking: -0.0063, color: "#0e0d12" };
const FACT: TextStyle = { font: "inter400", size: 6.72, tracking: -0.05, color: "#6a6c71" };
const FAINT = "#7d7f83";
const STAR = "#f8c51c";

interface Trip {
  readonly title: string;
  readonly photo: PhotoName;
  readonly distance: string;
  readonly duration: string;
  readonly rating: string;
}

/** The third card runs out of the picture after its distance. */
const TRIPS: readonly Trip[] = [
  { title: "Mountain Hike", photo: "boulder", distance: "12 km", duration: "4 hrs", rating: "4.8" },
  { title: "Tropical Paradise", photo: "beach", distance: "2.5 km", duration: "All day", rating: "4.9" },
  { title: "Forest Trail", photo: "birches", distance: "8 km", duration: "", rating: "" },
];

const CARD = { x: 27.5, y: 127.2, size: 163.2, radius: 7, pitch: 173.5 };
/** The photograph of a card, from the card's top left corner. */
const PICTURE = { x: 8.6, y: 29.5, width: 145.4, height: 109, radius: 6 };
/** Row of facts below it: its baseline, the middle of its icons, and the places of icons and words. */
const FACTS = { baseline: 153, middle: 150.1, pin: 12, distance: 18.4, clock: 76.7, duration: 82.6, star: 139.2, rating: 145 };

/** A thin arrow with its head at (x, y), pointing along (dx, dy). */
function arrow(stage: Stage, x: number, y: number, dx: number, dy: number, head: number, thickness: number, color: string): void {
  const length = Math.hypot(dx, dy);
  const [ux, uy] = [dx / length, dy / length];
  const path = new Path2D();
  path.moveTo(x - dx, y - dy);
  path.lineTo(x, y);
  path.moveTo(x - (ux + uy) * head, y - (uy - ux) * head);
  path.lineTo(x, y);
  path.lineTo(x - (ux - uy) * head, y - (uy + ux) * head);
  stage.stroke(path, thickness, color);
}

function pin(stage: Stage, x: number, y: number): void {
  const drop = new Path2D();
  drop.arc(x, y - 0.6, 2.6, Math.PI * 0.82, Math.PI * 2.18);
  drop.lineTo(x, y + 3.2);
  drop.closePath();
  stage.stroke(drop, 0.65, FAINT);
  stage.ring(x, y - 0.6, 1, 0.6, FAINT);
}

function clock(stage: Stage, x: number, y: number): void {
  stage.ring(x, y, 3, 0.65, FAINT);
  stage.line(x, y - 1.8, x, y, 0.6, FAINT);
  stage.line(x, y, x + 1.4, y + 0.6, 0.6, FAINT);
}

function star(stage: Stage, x: number, y: number, radius: number): void {
  const path = new Path2D();
  for (let i = 0; i < 10; i++) {
    const [angle, reach] = [(i * Math.PI) / 5 - Math.PI / 2, i % 2 ? radius * 0.48 : radius];
    path.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
  }
  path.closePath();
  stage.fill(path, STAR);
}

function trip(stage: Stage, { title, photo, distance, duration, rating }: Trip): void {
  const { baseline, middle } = FACTS;
  stage.card(0, 0, CARD.size, CARD.size, CARD.radius, "#ffffff");
  stage.text(title, 8.4, 20, TITLE);
  arrow(stage, 151.8, 11, 5, -5, 3.9, 0.75, "#8d9092");
  stage.photo(photo, PICTURE.x, PICTURE.y, PICTURE.width, PICTURE.height, { radius: PICTURE.radius });
  pin(stage, FACTS.pin, middle);
  stage.text(distance, FACTS.distance, baseline, FACT);
  if (!duration) return;
  clock(stage, FACTS.clock, middle);
  stage.text(duration, FACTS.duration, baseline, FACT);
  star(stage, FACTS.star, middle + 0.2, 3.7);
  stage.text(rating, FACTS.rating, baseline, FACT);
}

const HAZE = (alpha: number): string => `rgba(212, 222, 221, ${alpha})`;

/** Blue sky, paler towards the ground and to the right, with a cloud that fills the right half. */
function sky(stage: Stage, width: number, height: number): void {
  stage.rect(0, 0, width, height, stage.linear(0, 0, 0, height, [
    [0, "#49b4d6"], [0.28, "#4db7d8"], [0.42, "#58bad7"], [0.66, "#6abcd3"], [0.8, "#75bfd3"], [0.89, "#88c5d5"], [1, "#9acbd6"],
  ]));
  stage.rect(0, 0, width, height, stage.linear(0, 0, 200, 60, [[0, HAZE(0)], [1, HAZE(0.06)]]));
  const cloud = new Path2D();
  const outline: readonly (readonly [x: number, y: number])[] = [
    [600, 13], [388, 15], [362, 22], [346, 38], [326, 62], [306, 80], [282, 90], [270, 110], [262, 170], [258, 330], [600, 330],
  ];
  for (const point of outline) cloud.lineTo(...point);
  stage.blurred(5, (soft) => soft.fill(cloud, HAZE(0.3)));
  stage.rect(0, 0, width, height, stage.linear(141, 141, 350, 350, [[0, HAZE(0)], [0.42, HAZE(0.36)], [0.71, HAZE(0.6)], [1, HAZE(0.8)]]));
}

/** "Discover Your Next Adventure": trips on white cards under a blue sky. */
export const ADVENTURE_BLUE: Slide = {
  width: 566.7,
  height: 318.8,
  draw(stage) {
    sky(stage, this.width, this.height);
    stage.text("Discover Your", 26.8, 55.5, HEADLINE);
    stage.text("Next Adventure", 26.8, 85.6, { ...HEADLINE, tracking: -0.0365 });
    stage.disc(253.7, 76.2, 13.6, "#ffffff", 0.2);
    arrow(stage, 260.2, 76.2, 11.8, 0, 7.2, 1.7, "#fbffff");
    for (const [i, one] of TRIPS.entries()) stage.within({ x: CARD.x + i * CARD.pitch, y: CARD.y }, () => trip(stage, one));
    stage.text("01", 26.5, 302.4, { ...FACT, tracking: 0.1, color: "#75a9b1" });
  },
};
