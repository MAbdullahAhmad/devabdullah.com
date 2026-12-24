'use client';

import {
  Bloom,
  DepthOfField,
  EffectComposer,
  GodRays,
  ToneMapping,
} from '@react-three/postprocessing';
import { useFrame, useThree } from '@react-three/fiber';
import {
  BlendFunction,
  Effect,
  EffectAttribute,
  KernelSize,
  ToneMappingMode,
  type DepthOfFieldEffect,
} from 'postprocessing';
import { useMemo, useRef, type RefObject } from 'react';
import { Uniform, Vector3, type Mesh } from 'three';
import { HERO_X, HERO_Z } from './framing';
import { palettes, type ThemeName } from './palette';
import { film } from './store';
import { heroTrack, lensTrack } from './timeline';

/**
 * The last piece of glass before the eye: it bends the edges, splits their
 * colors, darkens the corners and adds film grain. Scrolling fast bends the
 * whole picture a little.
 */
class LensEffect extends Effect {
  constructor() {
    super(
      'Lens',
      /* glsl */ `
      uniform float uFringe, uBend, uTime, uShade, uExposure;

      float grain(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453);
      }
      vec2 bend(vec2 uv, float k) {
        vec2 p = uv - 0.5;
        float r = dot(p, p);
        p *= 1.0 + (k + abs(uBend) * 0.16) * (r - 0.28);
        p.y += uBend * 0.09 * (cos(p.x * 3.14159) - 0.5);
        return p + 0.5;
      }
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        vec2 p = uv - 0.5;
        float edge = smoothstep(0.1, 0.72, length(p * vec2(1.0, 0.85)));
        float s = uFringe * 0.02 * edge + abs(uBend) * 0.02;
        vec3 c = vec3(0.0);
        vec3 w = vec3(0.0);
        for (int i = 0; i < 7; i++) {
          float t = float(i) / 6.0;
          vec3 k = vec3(1.0 - smoothstep(0.1, 0.62, t),
                        1.0 - abs(t - 0.5) * 2.0,
                        smoothstep(0.38, 0.9, t)) + 0.001;
          c += texture2D(inputBuffer, bend(uv, 0.02 + (t - 0.5) * s * 5.0)).rgb * k;
          w += k;
        }
        c = c / w * uExposure;
        c *= 1.0 - uShade * pow(edge, 1.6);
        float l = dot(c, vec3(0.3, 0.6, 0.1));
        c += (grain(uv * resolution) - 0.5) * 0.045 * (0.25 + sqrt(max(l, 0.0))) ;
        outputColor = vec4(max(c, 0.0), inputColor.a);
      }`,
      {
        blendFunction: BlendFunction.NORMAL,
        attributes: EffectAttribute.CONVOLUTION,
        uniforms: new Map([
          ['uFringe', new Uniform(0.5)],
          ['uBend', new Uniform(0)],
          ['uTime', new Uniform(0)],
          ['uShade', new Uniform(0.5)],
          ['uExposure', new Uniform(1)],
        ]),
      },
    );
  }
}

export function Lens({
  theme,
  rich,
  still,
  sky,
}: {
  theme: ThemeName;
  rich: boolean;
  still: boolean;
  sky: RefObject<Mesh | null>;
}) {
  const lens = useMemo(() => new LensEffect(), []);
  const lensRef = useRef<LensEffect>(null);
  const focus = useRef<DepthOfFieldEffect>(null);
  const at = useMemo(() => new Vector3(HERO_X, 2.4, HERO_Z), []);
  const camera = useThree((s) => s.camera);
  const p = palettes[theme];

  useFrame(({ clock }) => {
    const v = lensTrack.value;
    const u = lensRef.current?.uniforms;
    if (u) {
      u.get('uFringe')!.value = still
        ? 0.2
        : v.fringe * (theme === 'dark' ? 1 : 0.8);
      u.get('uBend')!.value = still
        ? 0
        : Math.max(-1, Math.min(1, film.velocity * 2.2));
      u.get('uTime')!.value = still ? 1 : clock.elapsedTime % 10;
      u.get('uShade')!.value = theme === 'dark' ? 0.6 : 0.2;
      u.get('uExposure')!.value = v.exposure;
    }
    if (focus.current) {
      // Keep him sharp in the hero, then the whole desk.
      const f = heroTrack.value.framing;
      at.set(HERO_X * f, 2.2, HERO_Z * f - 1.1 * (1 - f));
      const d = camera.position.distanceTo(at);
      const m = focus.current.cocMaterial;
      m.focusDistance = d;
      m.focusRange = 3 + d * (1.15 - v.blur * 0.45) * (1 - f * 0.45);
      focus.current.bokehScale = 1.2 + v.blur * 2.8;
    }
  });

  return (
    <EffectComposer multisampling={rich ? 4 : 2} enableNormalPass={false}>
      <>
        {rich && (
          <DepthOfField
            ref={focus}
            focusDistance={0.05}
            focalLength={0.05}
            bokehScale={3}
            resolutionScale={0.5}
          />
        )}
      </>
      <>
        {rich && p.rays > 0 && sky.current && (
          <GodRays
            sun={sky.current}
            samples={48}
            density={0.94}
            decay={0.93}
            weight={p.rays}
            exposure={0.34}
            clampMax={1}
            kernelSize={KernelSize.SMALL}
            resolutionScale={0.4}
            blur
          />
        )}
      </>
      <Bloom
        mipmapBlur
        luminanceThreshold={1}
        luminanceSmoothing={0.25}
        intensity={p.bloom}
        radius={0.72}
      />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <primitive ref={lensRef} object={lens} dispose={null} />
    </EffectComposer>
  );
}
