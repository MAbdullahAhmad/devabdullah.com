'use client';

import {
  MeshTransmissionMaterial,
  RoundedBox,
  useTexture,
} from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  SRGBColorSpace,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type ShaderMaterial,
} from 'three';
import portrait from '@/assets/portrait.webp';
import { HERO_X, HERO_Z } from './framing';
import { smooth } from './palette';
import { Pane } from './Pane';
import { heroTrack } from './timeline';
import { Words } from './Words';

/** Things on this layer are seen by the camera but not mirrored in water. */
export const NO_MIRROR = 1;

/** The studio backdrop of the original photo, for the frame on the desk. */
function useBackdrop() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 512;
    const x = c.getContext('2d')!;
    x.fillStyle = '#04182b';
    x.fillRect(0, 0, 384, 512);
    const g = x.createRadialGradient(192, 230, 10, 192, 240, 300);
    g.addColorStop(0, '#1d7aa6');
    g.addColorStop(0.5, '#0d466c');
    g.addColorStop(1, 'rgba(4,24,43,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 384, 512);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
}

export function Hero({ still, rich }: { still: boolean; rich: boolean }) {
  const photo = useTexture(portrait.src, (t) => {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
  });
  const backdrop = useBackdrop();
  const person = useRef<Group>(null);
  const back = useRef<Mesh>(null);
  const pane = useRef<Group>(null);
  const glass = useRef<Mesh>(null);
  const eye = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    pane.current?.traverse((o) => o.layers.set(NO_MIRROR));
  }, [rich]);

  useFrame(({ pointer: p, clock, camera }, dt) => {
    camera.layers.enable(NO_MIRROR);
    const h = heroTrack.value;
    const k = 1 - Math.exp(-dt * 3);
    const calm = still ? 0 : h.framing;
    eye.current.x += (p.x * calm - eye.current.x) * k;
    eye.current.y += (p.y * calm - eye.current.y) * k;
    const { x, y } = eye.current;
    if (person.current) person.current.position.x = HERO_X + x * 0.03;
    const f = smooth(h.frame);
    if (back.current) {
      back.current.visible = f > 0.004;
      (back.current.material as MeshBasicMaterial).opacity = f;
    }
    // The pane in front of him slides aside and out of the picture. It never
    // grows or passes his face; the frame on the desk has glass of its own.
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
    if (glass.current) {
      glass.current.visible = f > 0.01;
      (glass.current.material as ShaderMaterial).uniforms.uAlpha!.value =
        f * 0.4;
    }
  });

  return (
    <>
      <Words />
      <mesh ref={back} visible={false} position={[HERO_X, 1.735, HERO_Z - 0.1]}>
        <planeGeometry args={[2.44, 3.24]} />
        <meshBasicMaterial map={backdrop} transparent toneMapped={false} />
      </mesh>
      <group ref={person} position={[HERO_X, 1.63, HERO_Z]}>
        <mesh renderOrder={4}>
          <planeGeometry args={[2.25, 3]} />
          <meshBasicMaterial
            map={photo}
            transparent
            alphaTest={0.02}
            toneMapped={false}
          />
        </mesh>
      </group>
      <group ref={pane}>
        {rich && (
          <RoundedBox
            args={[1.42, 1.02, 0.1]}
            radius={0.048}
            smoothness={6}
            renderOrder={6}
          >
            <MeshTransmissionMaterial
              samples={6}
              resolution={768}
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
      <Pane
        ref={glass}
        w={2.4}
        h={3.2}
        radius={0.05}
        body={0.01}
        at={[HERO_X, 1.735, HERO_Z + 0.03]}
        order={5}
      />
    </>
  );
}
