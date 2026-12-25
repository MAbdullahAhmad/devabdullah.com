'use client';

import { PerformanceMonitor, useGLTF } from '@react-three/drei';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  Component,
  Suspense,
  type ReactNode,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  EquirectangularReflectionMapping,
  NoToneMapping,
  type DirectionalLight,
  type Group,
  type Mesh,
  type Texture,
} from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { file } from './files';
import { After } from './After';
import { BakeLoader, bakes } from './bakes';
import { Devices } from './Devices';
import { Hero } from './Hero';
import { Lens } from './Lens';
import { look, mix, type ThemeName } from './palette';
import { Rig } from './Rig';
import { Space } from './Space';
import { film, placeOf, useLoading } from './store';
import { Warm } from './Warm';
import { Air, World } from './World';
import { Inside, outside } from './Inside';
import { flying } from './Land';
import { Projects } from './Projects';

/** Screenshot builds draw frames by hand, one at a time. */
const TEST = process.env.NEXT_PUBLIC_FILM_TEST === '1';

function Shoot() {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    let t = 1;
    let n = 0;
    const shot = (second: number) => {
      scrollTo({ top: placeOf(second), behavior: 'instant' });
      dispatchEvent(new Event('scroll'));
      film.jump = true;
      for (let i = 0; i < 5; i++) advance((t += 1.1));
    };
    const id = setInterval(() => {
      advance((t += 0.1));
      if (++n < 6) return;
      clearInterval(id);
      Object.assign(window, { __stage: true, __shot: shot });
    }, 50);
    return () => clearInterval(id);
  }, [advance]);
  return null;
}

/** Fetches the light of the other theme, just before it is needed. */
function Soon({ theme }: { theme: ThemeName }) {
  // The other theme is fetched when the pointer reaches the switch.
  useEffect(() => {
    const fetch = () => {
      const other = theme === 'dark' ? 'light' : 'dark';
      useLoader.preload(HallLoader, [
        file('env-dark.exr'),
        file(`env-${other}.exr`),
      ]);
      useLoader.preload(BakeLoader, [
        file(`deskOn-${other}.webp`),
        file(`deskOff-${other}.webp`),
      ]);
      for (const part of ['hall', 'floor'])
        useLoader.preload(BakeLoader, [
          file(`${part}-dark.webp`),
          file(`${part}-${other}.webp`),
        ]);
    };
    addEventListener('theme-soon', fetch, { once: true });
    return () => removeEventListener('theme-soon', fetch);
  }, [theme]);
  return null;
}

class HallLoader extends EXRLoader {
  override load(...[url, done, ...rest]: Parameters<EXRLoader['load']>) {
    return super.load(
      url,
      (t, data) => {
        t.mapping = EquirectangularReflectionMapping;
        done?.(t, data);
      },
      ...rest,
    );
  }
}

/** If any part fails to load, the page falls back to the plain hero. */
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  override state = { bad: false };
  static getDerivedStateFromError = () => ({ bad: true });
  override componentDidCatch() {
    useLoading.getState().set({ failed: true, ready: true });
  }
  override render() {
    return this.state.bad ? null : this.props.children;
  }
}

/** Reflections: a picture of the hall itself, taken from the desk. The film
 *  opens at night, so the light theme needs both pictures. */
function Light({ theme }: { theme: ThemeName }) {
  const [night, day] = useLoader(HallLoader, [
    file('env-dark.exr'),
    file(`env-${theme}.exr`),
  ]);
  const key = useRef<DirectionalLight>(null);
  const cool = useRef<DirectionalLight>(null);
  const rim = useRef<DirectionalLight>(null);
  useFrame(({ scene }) => {
    const d = look.day;
    scene.environment = (d > 0.4 ? day : night) as Texture;
    scene.environmentIntensity = flying() ? mix(1.3, 0.5, d) : look.env;
    scene.environmentRotation.set(0, bakes.turn, 0);
    // the world inside has its own sun; these only fill its shadows
    const inside = flying();
    if (key.current) key.current.intensity = inside ? look.fill : look.key;
    if (cool.current)
      cool.current.intensity = inside ? look.fill : mix(2.4, 1, d);
    if (rim.current)
      rim.current.intensity = inside ? look.fill : mix(1.5, 0.4, d);
  });
  return (
    <>
      <directionalLight ref={key} position={[-9, 17, 10]} color="#fff5ea" />
      <directionalLight ref={cool} position={[12, 7, -16]} color="#e0e6ff" />
      <directionalLight ref={rim} position={[-16, 5, -8]} color="#b9bdf0" />
    </>
  );
}

/** The hall and the desk. Not drawn while the camera is in the display. */
function Outside({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = outside();
  });
  return <group ref={ref}>{children}</group>;
}

/** Dust and drifting glass: everywhere except in space. */
function Far({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = !film.space;
  });
  return <group ref={ref}>{children}</group>;
}

/** Pixels drawn per pixel of the page, from the slowest computers up. */
const SHARP = [1, 1.2, 1.45, 1.75];
const PHONE = [1.3, 1.6, 2, 2.2];

export default function Stage({
  theme: wanted,
  still,
}: {
  theme: ThemeName;
  still: boolean;
}) {
  const theme = useDeferredValue(wanted);
  const root = useRef<HTMLDivElement>(null);
  const sky = useRef<Mesh>(null);
  const [visible, setVisible] = useState(true);
  const loaded = useLoading((l) => l.ready);
  const [quality, setQuality] = useState({ level: 3, cap: 3, up: false });
  const { level } = quality;
  const [phone] = useState(
    () => matchMedia('(pointer: coarse)').matches || innerWidth < 760,
  );
  const force = TEST && location.search.includes('rich');
  const rich = !phone && (level > 0 || force);

  useEffect(() => {
    const el = root.current?.closest('[data-film]');
    if (!el) return;
    const io = new IntersectionObserver(([e]) =>
      setVisible(!!e?.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="absolute inset-0" aria-hidden="true">
      <Canvas
        flat
        shadows="percentage"
        dpr={[1, (phone ? PHONE : SHARP)[level]!]}
        frameloop={visible && !TEST ? 'always' : 'never'}
        gl={{
          antialias: phone,
          powerPreference: 'high-performance',
          toneMapping: NoToneMapping,
        }}
        camera={{ fov: 28, near: 0.4, far: 460, position: [4, 2, 5] }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            // Leaving the page also closes the scene; that isn't a failure.
            if (!gl.domElement.isConnected) return;
            e.preventDefault();
            useLoading.getState().set({ failed: true, ready: true });
          });
        }}
        style={{ touchAction: 'pan-y' }}
      >
        {loaded && (
          <PerformanceMonitor
            bounds={(hz) => (hz > 100 ? [55, 85] : [42, 56])}
            // One step less sharp when it is too slow, and back again when
            // there is time. A step that failed twice is not tried again.
            onDecline={() =>
              setQuality(({ level: l, cap, up }) => {
                const next = Math.max(0, l - 1);
                return { level: next, cap: up ? next : cap, up: false };
              })
            }
            onIncline={() =>
              setQuality((q) =>
                q.level < q.cap ? { ...q, level: q.level + 1, up: true } : q,
              )
            }
          />
        )}
        <Safe>
          <Suspense fallback={null}>
            <Rig still={still} theme={theme} />
            <Light theme={theme} />
            <Outside>
              <World theme={theme} phone={phone} sky={sky} />
              <Devices theme={theme} still={still} />
              {!still && <After />}
              <Hero still={still} rich={rich} />
            </Outside>
            <Far>
              <Air still={still} phone={phone} />
            </Far>
            {!still && <Space phone={phone} />}
            {!still && <Inside theme={theme} phone={phone} />}
            {!still && <Projects phone={phone} />}
            <Lens
              theme={theme}
              rich={rich}
              phone={phone}
              still={still}
              sky={sky}
            />
            <Soon theme={theme} />
            <Warm samples={rich ? 4 : 2} />
            {TEST && <Shoot />}
          </Suspense>
        </Safe>
      </Canvas>
    </div>
  );
}

// The visual timeline editor, for development only: open /?studio
if (
  process.env.NODE_ENV === 'development' &&
  location.search.includes('studio')
)
  void import('@theatre/studio').then((m) => m.default.initialize());

useGLTF.preload(file('hall.glb'));
useGLTF.preload(file('desk.glb'));
