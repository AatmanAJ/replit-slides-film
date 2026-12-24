/** The layout of the deck's two title slides: a large word, a wide photograph, a tagline and three figures. */
import type { Stage } from "../../engine/stage.ts";
import type { PhotoName } from "../../engine/photos.ts";
import type { Slide } from "../slide.ts";
import {
  AXIS, bold, chip, dash, divider, dots, FOOT_RULE_Y, label, LEFT, light, masthead, PAGE, picture, regular, RIGHT, rule, typeset, withStop, type Print,
} from "./chrome.ts";

export interface Figure {
  readonly x: number;
  readonly label: string;
  readonly value: string;
  /** A small unit after the value, and where it starts. */
  readonly unit?: readonly [text: string, x: number];
}

export interface Cover {
  readonly count: string;
  readonly eyebrow: string;
  readonly section: string;
  readonly kind: string;
  /** The title without its burgundy full stop, its left edge and its baseline. */
  readonly title: { readonly text: string; readonly size: number; readonly tracking: number; readonly x: number; readonly y: number };
  readonly issue: { readonly heading: string; readonly number: string; readonly y: number };
  readonly photo: { readonly name: PhotoName; readonly top: number; readonly bottom: number; readonly look: Print };
  readonly badge: { readonly text: string; readonly right: number };
  readonly place: { readonly name: string; readonly detail: string; readonly left: number };
  readonly tagline: { readonly strong: string; readonly rest: string; readonly restX: number };
  readonly body: readonly [string, string];
  readonly figures: readonly Figure[];
  readonly figuresFrom: number;
  readonly page: string;
}

const PLACE = { top: 518.2, bottom: 559.8, right: 1215.7 } as const;

export function cover(spec: Cover): Slide {
  const { title, issue, photo, badge, place, tagline } = spec;
  const draw = (stage: Stage): void => {
    masthead(stage, { markX: 53.3, markY: 29.2, nameX: 77, fieldX: 145.2, field: label(10.1, 0.146, AXIS.faint), baseline: 40 });
    const head = label(10.4, 0.226);
    typeset(stage, [
      ["BRAND BOOK", 892, 40, head],
      ["VOL. 02 / 2026", 1008.3, 39.9, { ...head, color: AXIS.mid }],
      [spec.count, 1226.8, 40, { ...head, color: AXIS.mid, align: "right" }],
      [spec.eyebrow, 85.6, 94.6, label(10.4, 0.284, AXIS.burgundy)],
      [spec.section, 1079.7, 93.8, label(9.5, 0.25, AXIS.pale)],
      [spec.kind, 1226.6, 93.8, label(9.5, 0.252, AXIS.ink, "right")],
      [issue.heading, 1226.6, issue.y - 26, label(9.7, 0.249, AXIS.pale, "right")],
      [issue.number, 1113.1, issue.y, bold(17.9, 0)],
      ["/ 2026", 1229.2, issue.y, regular(17.9, -0.01, "#a9a9a9", "right")],
    ]);
    dots(stage, 40, 10.4, AXIS.pale, [992.6, 1143.4]);
    divider(stage, 1174, 86, 96.6, AXIS.innerRule);
    dash(stage, 90.5);

    withStop(stage, title.text, title.x, title.y, bold(title.size, title.tracking));

    picture(stage, photo.name, LEFT, photo.top, RIGHT - LEFT, photo.bottom - photo.top, photo.look);
    chip(stage, 63.9, photo.top + 10.8, badge.right - 63.9, 19.8, "#f5f4f2", 0.9);
    stage.text(badge.text, 73.8, photo.top + 22.8, label(7.8, 0.296));
    stage.card(place.left, PLACE.top, PLACE.right - place.left, PLACE.bottom - PLACE.top, 2.5, "#ffffff", 0.92);
    typeset(stage, [
      [place.name, place.left + 12, 536.1, bold(12.85, -0.012)],
      [place.detail, place.left + 12.1, 550.3, label(8.4, 0.133, AXIS.pale)],
      [tagline.strong, 100, 610.1, bold(24, -0.014)],
      [tagline.rest, tagline.restX, 610.1, light(24, -0.015)],
      [spec.body[0], 99.8, 638.8, regular(12, 0.0075)],
      [spec.body[1], 99.8, 657.4, regular(12, 0.007)],
    ]);
    dash(stage, 598.8, 81.9);

    divider(stage, spec.figuresFrom, 615.6, 663.4, "#e3e3e3");
    for (const [i, figure] of spec.figures.entries()) {
      if (i) divider(stage, figure.x - 21.6, 615.6, 663.4, "#f9f9f9");
      stage.text(figure.label, figure.x - 0.2, 625, label(9.6, 0.182, AXIS.pale));
      stage.text(figure.value, figure.x, 658.6, bold(30.5, -0.024));
      if (figure.unit) stage.text(figure.unit[0], figure.unit[1], 658.8, regular(13.6, -0.025, "#7d7f81"));
    }

    rule(stage, FOOT_RULE_Y, AXIS.footRule);
    const foot = label(9.47, 0.213);
    typeset(stage, [
      ["OSLO", 51, 692.8, foot],
      ["KYOTO", 120.8, 692.8, foot],
      ["PORTO", 198.2, 692.8, foot],
      ["EST. 2009", 286.1, 692.8, { ...foot, color: AXIS.pale }],
      ["AXIS-ARCHITECTURE.CO", 992.5, 693.7, label(10.6, 0.172)],
      [spec.page, 1227.3, 693.6, label(10.8, 0.15, "#868686", "right")],
    ]);
    dots(stage, 692.8, 9.47, AXIS.faint, [100.4, 178]);
    dots(stage, 693.6, 10.6, AXIS.pale, [1172.3]);
    divider(stage, 261.2, 681, 694, AXIS.innerRule);
  };
  return { ...PAGE, draw };
}
