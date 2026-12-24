/** The film's photographs, by name. They are decoded once, before the first frame. */
export const PHOTOS = [
  "tower", "skater", "bowls", "living", "kitchen", "bedroom", "library", "runners", "city", "cafe", "palace", "villa",
  "boulder", "beach", "birches", "hiker", "studio", "pavilion", "team", "larch", "atrium", "pool", "lake",
] as const;

export type PhotoName = (typeof PHOTOS)[number];

/** What both a browser image and a Skia image offer. */
export interface Picture {
  readonly width: number;
  readonly height: number;
}

const pictures = new Map<PhotoName, Picture>();

export const registerPhoto = (name: PhotoName, picture: Picture): void => void pictures.set(name, picture);

export function photo(name: PhotoName): Picture {
  const picture = pictures.get(name);
  if (!picture) throw new Error(`photograph "${name}" is not loaded`);
  return picture;
}
