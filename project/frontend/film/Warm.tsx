'use client';

import { useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import { Fog, HalfFloatType, WebGLRenderTarget, type Object3D } from 'three';
import { INSIDE } from './scenes';
import { useLoading } from './store';

const frame = () => new Promise((done) => requestAnimationFrame(done));

/**
 * Prepares every scene of the film behind the splash screen. The graphics
 * card builds each material the first time it is drawn, and doing that during
 * the film made it stop for a moment at every new scene. So everything is
 * built side by side here, and then drawn once into a tiny hidden picture.
 */
export function Warm({ samples: now }: { samples: number }) {
  const { gl, scene, camera } = useThree();
  const [samples] = useState(now);
  useEffect(() => {
    let on = true;
    // Same kind of picture as the real one: the programs depend on it.
    const small = new WebGLRenderTarget(16, 16, {
      type: HalfFloatType,
      samples,
    });
    const fog = new Fog('#000', 1, 2);
    const into = (part: Object3D, work: () => void) => {
      const had = scene.fog;
      const target = gl.getRenderTarget();
      scene.fog = part.name === INSIDE ? fog : null;
      gl.setRenderTarget(small);
      work();
      gl.setRenderTarget(target);
      scene.fog = had;
    };
    const parts = () =>
      scene.children.filter((o) => !('isLight' in o) && !('isCamera' in o));

    const run = async () => {
      // the first frames set the light and place everything
      for (let i = 0; i < 3; i++) await frame();
      const built: Promise<unknown>[] = [];
      for (const part of parts())
        into(part, () => built.push(gl.compileAsync(part, camera, scene)));
      await Promise.race([
        Promise.all(built),
        new Promise((done) => setTimeout(done, 3500)),
      ]);
      for (const part of parts()) {
        await frame();
        if (!on) return;
        const others = scene.children.filter(
          (o) => o !== part && o.visible && !('isLight' in o),
        );
        const hidden: Object3D[] = [];
        const culled: Object3D[] = [];
        others.forEach((o) => (o.visible = false));
        part.traverse((o) => {
          if (!o.visible) hidden.push(o);
          if (o.frustumCulled) culled.push(o);
          o.visible = true;
          o.frustumCulled = false;
        });
        into(part, () => gl.render(scene, camera));
        hidden.forEach((o) => (o.visible = false));
        culled.forEach((o) => (o.frustumCulled = true));
        others.forEach((o) => (o.visible = true));
      }
    };
    run()
      // the film works without this too, only less smoothly at first
      .catch(() => undefined)
      .then(() => {
        small.dispose();
        if (on) useLoading.getState().set({ ready: true });
      });
    return () => {
      on = false;
    };
  }, [gl, scene, camera, samples]);
  return null;
}
