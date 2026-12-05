import {getHolidayContent} from '@richardmcquiston01/holiday-sign-generator';
import type {
  Holiday,
  ImageOption,
  PathCommand,
} from '@richardmcquiston01/holiday-sign-generator';
import {SUPPLIED_IMAGE_ART} from './suppliedImageArt.js';
import type {RawImageArt} from './suppliedImageArt.js';

/** Package catalog images that are replaced by the supplied artwork. */
const HIDDEN_CATALOG_IMAGE_IDS: Readonly<Partial<Record<Holiday, string[]>>> = {
  christmas: ['tree'],
  halloween: ['pumpkin'],
  stPatricksDay: ['shamrock'],
};

/** Parses the generated absolute M/L/C/Z path strings into the package's PathCommand shape. */
export function parseAbsolutePath(d: string): PathCommand[] {
  const commands: PathCommand[] = [];
  const tokens = d.match(/[MLCZ]|-?\d*\.?\d+/g) ?? [];
  let index = 0;
  const next = (): number => Number(tokens[index++]);

  while (index < tokens.length) {
    const letter = tokens[index++];
    switch (letter) {
      case 'M':
      case 'L':
        commands.push({type: letter, x: next(), y: next()});
        break;
      case 'C':
        commands.push({
          type: 'C',
          x1: next(),
          y1: next(),
          x2: next(),
          y2: next(),
          x: next(),
          y: next(),
        });
        break;
      case 'Z':
        commands.push({type: 'Z'});
        break;
      default:
        throw new Error(`Unexpected path token "${letter}" in image art.`);
    }
  }
  return commands;
}

function toImageOption(art: RawImageArt): ImageOption {
  // One PathCommand list holds every subpath so holes (eyes, buttons) stay
  // holes under even-odd fill.
  return {id: art.id, label: art.label, paths: [parseAbsolutePath(art.d)]};
}

const customImageCache = new Map<Holiday, readonly ImageOption[]>();

/** Images supplied by this app (not in the package catalog) for a holiday. */
export function getCustomImages(holiday: Holiday): readonly ImageOption[] {
  let images = customImageCache.get(holiday);
  if (!images) {
    images = (SUPPLIED_IMAGE_ART[holiday] ?? []).map(toImageOption);
    customImageCache.set(holiday, images);
  }
  return images;
}

/** Every image choice shown for a holiday: supplied artwork first, then remaining catalog images. */
export function getImageOptions(holiday: Holiday): readonly ImageOption[] {
  const hidden = HIDDEN_CATALOG_IMAGE_IDS[holiday] ?? [];
  const catalogImages = getHolidayContent(holiday).images.filter(
    image => !hidden.includes(image.id),
  );
  return [...getCustomImages(holiday), ...catalogImages];
}

/** Looks up a supplied (non-catalog) image by id. */
export function findCustomImage(
  holiday: Holiday,
  imageId: string,
): ImageOption | undefined {
  return getCustomImages(holiday).find(image => image.id === imageId);
}
