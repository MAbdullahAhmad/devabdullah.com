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
import { After } from './After';
import { BakeLoader, bakes } from './bakes';
import { Devices } from './Devices';
import { Hero } from './Hero';
import { Lens } from './Lens';
import { look, mix, type ThemeName } from './palette';
import { Rig } from './Rig';
import { Space } from './Space';
import { film, placeOf, useLoading } from './store';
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

/** Tells the splash screen when a few full frames have been drawn. */
function Ready({ theme }: { theme: ThemeName }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 5) {
      useLoading.getState().set({ ready: true });
      // Fetch the other theme quietly, so switching is instant.
      const other = theme === 'dark' ? 'light' : 'dark';
      setTimeout(() => {
        useLoader.preload(HallLoader, [
          '/film/env-dark.exr',
          `/film/env-${other}.exr`,
        ]);
        useLoader.preload(BakeLoader, [
          `/film/deskOn-${other}.webp`,
          `/film/deskOff-${other}.webp`,
        ]);
        for (const part of ['hall', 'floor'])
          useLoader.preload(BakeLoader, [
            `/film/${part}-dark.webp`,
            `/film/${part}-${other}.webp`,
          ]);
      }, 1500);
    }
  });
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
    '/film/env-dark.exr',
    `/film/env-${theme}.exr`,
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
  const [level, setLevel] = useState(2);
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
        dpr={phone ? [1, 1.4] : level === 2 ? [1, 1.75] : 1}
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
        <PerformanceMonitor
          onDecline={() => setLevel((l) => Math.max(0, l - 1))}
        />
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
            <Lens theme={theme} rich={rich} still={still} sky={sky} />
            <Ready theme={theme} />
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

useGLTF.preload('/film/hall.glb');
useGLTF.preload('/film/desk.glb');
