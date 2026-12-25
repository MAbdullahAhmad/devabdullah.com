'use client';

import {
  MeshTransmissionMaterial,
  RoundedBox,
  useFBO,
  useTexture,
} from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import { HalfFloatType, SRGBColorSpace, type Group, type Mesh } from 'three';
import portrait from '@/assets/portrait.webp';
import { HERO_X, HERO_Z } from './framing';
import { smooth } from './palette';
import { Pane } from './Pane';
import { LEAN, Stand } from './Stand';
import { heroTrack } from './timeline';
import { Words } from './Words';

/** Things on this layer are seen by the camera but not mirrored in water. */
export const NO_MIRROR = 1;

/**
 * The film's tone curve takes light away from everything dark, which is good
 * for the room and bad for a face: shadows go black and skin goes orange. This
 * adds the same amount first, so he comes out the way he was photographed.
 */
function asPhotographed(shader: { fragmentShader: string }) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    /* glsl */ `
    float least = min(outgoingLight.r, min(outgoingLight.g, outgoingLight.b));
    outgoingLight += 0.82 * (least < 0.04 ? sqrt(max(least, 0.0) / 6.25) - least : 0.04);
    // light falls from above: clean on the face, less toward the desk
    outgoingLight *= mix(0.62, 1.14, smoothstep(0.05, 0.72, vMapUv.y));
    #include <opaque_fragment>`,
  );
}

export function Hero({ still, rich }: { still: boolean; rich: boolean }) {
  const photo = useTexture(portrait.src, (t) => {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
  });
  const person = useRef<Group>(null);
  const pane = useRef<Group>(null);
  const slab = useRef<Mesh>(null);
  const behind = useFBO(900, 900, { type: HalfFloatType });
  const eye = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    pane.current?.traverse((o) => o.layers.set(NO_MIRROR));
  }, [rich]);

  useFrame(({ pointer: p, clock, camera, gl, scene }, dt) => {
    camera.layers.enable(NO_MIRROR);
    const h = heroTrack.value;
    const k = 1 - Math.exp(-dt * 3);
    const calm = still ? 0 : h.framing;
    eye.current.x += (p.x * calm - eye.current.x) * k;
    eye.current.y += (p.y * calm - eye.current.y) * k;
    const { x, y } = eye.current;
    if (person.current) person.current.position.x = HERO_X + x * 0.03;
    const f = smooth(h.frame);
    // he leans back with the glass, around the desk's edge of it
    if (person.current) person.current.rotation.x = -LEAN * f;
    // The pane in front of him slides aside and out of the picture. It never
    // grows or passes his face; his stand on the desk has glass of its own.
    const s = h.settle;
    const bob = still ? 0 : Math.sin(clock.elapsedTime * 0.55) * 0.025;
    if (pane.current) {
      pane.current.visible = s < 0.995;
      pane.current.position.set(
        HERO_X - 0.74 + x * 0.09 - s * 2.6,
        1.16 + bob + y * 0.05 - s * 1.15,
        HERO_Z + 0.62 + s * 0.5,
      );
      pane.current.rotation.set(
        -0.06 + y * 0.06,
        0.36 + x * 0.1 + s * 0.5,
        0.07 + s * 0.35,
      );
    }
    // What the glass bends: the scene without the glass, drawn fresh each
    // time and only while the pane is in the picture.
    if (slab.current && pane.current?.visible) {
      const clear = gl.autoClear;
      pane.current.visible = false;
      gl.autoClear = true;
      gl.setRenderTarget(behind);
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      gl.autoClear = clear;
      pane.current.visible = true;
    }
  });

  return (
    <>
      <Words />
      <group ref={person} position={[HERO_X, 0.05, HERO_Z]}>
        <mesh renderOrder={4} position-y={1.58}>
          <planeGeometry args={[2.25, 3]} />
          <meshBasicMaterial
            map={photo}
            transparent
            alphaTest={0.02}
            toneMapped={false}
            onBeforeCompile={asPhotographed}
          />
        </mesh>
      </group>
      <group ref={pane}>
        {rich && (
          <RoundedBox
            ref={slab}
            args={[1.42, 1.02, 0.1]}
            radius={0.048}
            smoothness={6}
            renderOrder={6}
          >
            <MeshTransmissionMaterial
              samples={6}
              buffer={behind.texture}
              resolution={16}
              transmission={1}
              thickness={0.4}
              roughness={0.04}
              ior={1.42}
              chromaticAberration={0.12}
              anisotropicBlur={0.06}
              distortion={0.18}
              distortionScale={0.35}
              temporalDistortion={still ? 0 : 0.05}
              envMapIntensity={0.7}
              color="#e2f3ff"
            />
          </RoundedBox>
        )}
        <Pane w={1.42} h={1.02} z={0.06} body={rich ? 0.01 : 0.08} order={7} />
      </group>
      <Stand />
    </>
  );
}
