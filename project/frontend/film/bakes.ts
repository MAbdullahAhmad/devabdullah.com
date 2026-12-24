import {
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from 'three';
import gains from './bakes.json';

/**
 * Light baked in Blender is stored as ordinary pictures, scaled to fit.
 * These numbers scale it back.
 */
export const bakes = {
  ...gains,
  /** lines the Blender panorama up with this scene */
  turn: -Math.PI / 2,
};

/** Loads a baked picture the way up that the models expect. */
export class BakeLoader extends TextureLoader {
  override load(
    ...[url, done, ...rest]: Parameters<TextureLoader['load']>
  ): Texture<HTMLImageElement> {
    const t = super.load(url, done, ...rest);
    t.flipY = false;
    t.colorSpace = SRGBColorSpace;
    t.minFilter = LinearMipmapLinearFilter;
    t.anisotropy = 4;
    return t;
  }
}
