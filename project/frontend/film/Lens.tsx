'use client';

import {
  Bloom,
  DepthOfField,
  EffectComposer,
  EffectGroup,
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
  type GodRaysEffect,
} from 'postprocessing';
import { useMemo, useRef, type RefObject } from 'react';
import {
  Color,
  MathUtils,
  Matrix4,
  Uniform,
  Vector3,
  type Mesh,
  type PerspectiveCamera,
} from 'three';
import { caustics, noise } from './glsl';
import { HERO_X, HERO_Z } from './framing';
import { look, mix, type ThemeName } from './palette';
import { film } from './store';
import { during } from './motion';
import {
  cameraTrack,
  heroTrack,
  insideTrack,
  lensTrack,
  sceneTrack,
} from './timeline';

const idle = new WeakSet<Effect>();
/** Turns an effect on or off. While it is off, its own drawing is skipped as
 *  well, which the library doesn't do by itself. */
function show(effect: Effect, on: boolean) {
  effect.blendMode.opacity.value = on ? 1 : 0;
  if (on) idle.delete(effect);
  else idle.add(effect);
  if (Object.hasOwn(effect, 'update')) return;
  const update = effect.update.bind(effect);
  effect.update = (...a) => {
    if (!idle.has(effect)) update(...a);
  };
}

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
      uniform float uFringe, uBend, uTime, uShade, uExposure, uFlooded, uLine, uLevel, uWetTime;
      uniform vec3 uDeep, uShallow, uCaustic, uEye;
      uniform mat4 uToWorld;
      ${noise}
      ${caustics}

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
      // how much of this pixel is under water, with a wavy waterline
      float below(vec2 uv) {
        float wave = 0.012 * sin(uv.x * 9.0 + uWetTime * 1.7) + 0.008 * sin(uv.x * 23.0 - uWetTime * 2.3);
        return smoothstep(0.004, -0.004, uv.y - uLine - wave);
      }
      vec3 submerge(vec3 c, vec2 uv, float depth) {
        vec4 w = uToWorld * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
        vec3 at = w.xyz / w.w;
        float d = min(distance(at, uEye), 90.0);
        // threads of light on everything below the surface
        if (depth < 0.9999 && at.y < uLevel) {
          float k = caustic(at.xz * 0.5 + at.y * 0.35, uWetTime * 0.5 + 20.0);
          c += (c + 0.04) * uCaustic * k * 5.0 * exp(-max(d - 14.0, 0.0) * 0.05);
        }
        vec3 water = mix(uDeep, uShallow, smoothstep(-0.1, 1.15, uv.y) * 0.75);
        c *= mix(vec3(1.0), vec3(0.62, 0.92, 1.0), smoothstep(6.0, 30.0, d));
        float fog = 1.0 - exp(-max(d - 11.0, 0.0) * 0.042);
        c = mix(c, water, clamp(fog, 0.0, 0.94));
        // shafts of light from above
        vec2 p = uv - vec2(0.68, 1.35);
        float a = atan(p.x, -p.y);
        float shaft = vnoise(vec2(a * 9.0, uWetTime * 0.16)) * vnoise(vec2(a * 21.0 + 4.0, uWetTime * 0.25));
        c += uShallow * shaft * smoothstep(1.5, 0.2, length(p)) * 0.55 * smoothstep(9.0, 26.0, d);
        return c;
      }
      void mainImage(const in vec4 inputColor, const in vec2 at, const in float depth, out vec4 outputColor) {
        vec2 uv = at;
        float wet = uFlooded > 0.0 ? below(at) : 0.0;
        if (wet > 0.0)
          uv += wet * 0.0022 * vec2(sin(at.y * 24.0 + uWetTime * 1.6), sin(at.x * 19.0 + uWetTime * 1.3));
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
        if (wet > 0.0) c = mix(c, submerge(c, at, depth), wet);
        if (uFlooded > 0.0) {
          float wave = 0.012 * sin(at.x * 9.0 + uWetTime * 1.7) + 0.008 * sin(at.x * 23.0 - uWetTime * 2.3);
          float line = abs(at.y - uLine - wave);
          c += uShallow * (smoothstep(0.006, 0.0, line) * 1.3 + smoothstep(0.05, 0.0, line) * 0.18);
        }
        c *= 1.0 - uShade * pow(edge, 1.6);
        float l = dot(c, vec3(0.3, 0.6, 0.1));
        c += (grain(uv * resolution) - 0.5) * 0.03 * (0.25 + sqrt(max(l, 0.0))) ;
        outputColor = vec4(max(c, 0.0), inputColor.a);
      }`,
      {
        blendFunction: BlendFunction.NORMAL,
        attributes: EffectAttribute.CONVOLUTION | EffectAttribute.DEPTH,
        uniforms: new Map<string, Uniform>([
          ['uFlooded', new Uniform(0)],
          ['uLine', new Uniform(-1)],
          ['uLevel', new Uniform(-10)],
          ['uWetTime', new Uniform(0)],
          ['uDeep', new Uniform(new Color())],
          ['uShallow', new Uniform(new Color())],
          ['uCaustic', new Uniform(new Color())],
          ['uEye', new Uniform(new Vector3())],
          ['uToWorld', new Uniform(new Matrix4())],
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
  phone,
  still,
  sky,
}: {
  theme: ThemeName;
  rich: boolean;
  phone: boolean;
  still: boolean;
  sky: RefObject<Mesh | null>;
}) {
  const lens = useMemo(() => new LensEffect(), []);
  const lensRef = useRef<LensEffect>(null);
  const focus = useRef<DepthOfFieldEffect>(null);
  const rays = useRef<GodRaysEffect>(null);
  const at = useMemo(() => new Vector3(HERO_X, 2.4, HERO_Z), []);
  const camera = useThree((s) => s.camera);
  const ahead = useMemo(() => new Vector3(), []);

  useFrame(({ clock }) => {
    const v = lensTrack.value;
    const u = lensRef.current?.uniforms;
    if (u) {
      u.get('uFringe')!.value = still ? 0.2 : v.fringe * mix(1, 0.8, look.day);
      u.get('uBend')!.value = still
        ? 0
        : Math.max(-1, Math.min(1, film.velocity * 2.2)) * (phone ? 0.1 : 0.6);
      u.get('uTime')!.value = still ? 1 : clock.elapsedTime % 10;
      u.get('uShade')!.value = mix(0.6, 0.2, look.day);
      u.get('uExposure')!.value = v.exposure;

      // where the surface crosses the picture
      const cam = camera as PerspectiveCamera;
      const gap = (film.level - cam.position.y) / 0.9;
      const tan = Math.tan(MathUtils.degToRad(cam.fov / 2));
      cam.getWorldDirection(ahead);
      const line = 0.5 + (gap - ahead.y) / tan / 2;
      const inside = insideTrack.value.cover > 0.999 || film.space;
      u.get('uFlooded')!.value = !inside && line > -0.1 ? 1 : 0;
      u.get('uLine')!.value = line;
      u.get('uLevel')!.value = film.level;
      u.get('uWetTime')!.value = still ? 3 : clock.elapsedTime;
      (u.get('uDeep')!.value as Color).copy(look.deep);
      (u.get('uShallow')!.value as Color).copy(look.shallow);
      (u.get('uCaustic')!.value as Color).copy(look.caustic);
      (u.get('uEye')!.value as Vector3).copy(cam.position);
      (u.get('uToWorld')!.value as Matrix4).multiplyMatrices(
        cam.matrixWorld,
        cam.projectionMatrixInverse,
      );
    }
    // the hall's window is not part of the world inside the display
    if (rays.current)
      show(
        rays.current,
        insideTrack.value.cover <= 0.999 &&
          (film.time <= 80 || film.time >= 90.5),
      );
    // out in space everything is sharp
    if (focus.current) show(focus.current, !film.space);
    if (focus.current && film.focus) {
      const m = focus.current.cocMaterial;
      m.focusDistance = film.focus;
      m.focusRange = film.range;
      focus.current.bokehScale = film.space ? 0.01 : 2.2;
    } else if (focus.current) {
      // Keep him sharp in the hero, then the whole desk.
      const f = heroTrack.value.framing;
      at.set(HERO_X * f, 2.2, HERO_Z * f - 1.1 * (1 - f));
      const e = cameraTrack.value.enter;
      const d = mix(camera.position.distanceTo(at), 5.6, e);
      const pictures =
        during(0.02, 0.1, sceneTrack.value.projects) *
        (1 - during(0.9, 0.98, sceneTrack.value.projects));
      const m = focus.current.cocMaterial;
      m.focusDistance = mix(d, 9, pictures);
      m.focusRange = mix(
        3 + d * (1.15 - v.blur * 0.45) * (1 - f * 0.45),
        7,
        pictures,
      );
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
        {rich && theme === 'dark' && sky.current && (
          <GodRays
            ref={rays}
            sun={sky.current}
            samples={48}
            density={0.94}
            decay={0.93}
            weight={0.022}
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
        intensity={theme === 'dark' ? 0.45 : 0.24}
        radius={0.72}
      />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      {/* a pass of its own: it reads the finished picture */}
      <EffectGroup>
        <primitive ref={lensRef} object={lens} dispose={null} />
      </EffectGroup>
    </EffectComposer>
  );
}
