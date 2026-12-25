/**
 * The scene's models, light and textures, in `public`. Browsers keep them for
 * a year, so when one of them changes, rename the folder (3, 4, …) here and
 * in `public/film`.
 */
const FOLDER = '/film/2/';
export const file = (name: string) => FOLDER + name;

/** What the first picture needs; the page asks for these right away. */
export const first = ['hall.glb', 'desk.glb', 'parts.glb', 'env-dark.exr'].map(
  file,
);

/** The pictures of the scene. They come after the list above. */
export const then = [
  'hall-dark.webp',
  'floor-dark.webp',
  'deskOn-dark.webp',
  'deskOff-dark.webp',
  'logos.webp',
  'earth.webp',
  'earth-more.webp',
  'enta.png',
].map(file);
