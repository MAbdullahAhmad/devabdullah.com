'use client';

import { PerformanceMonitor, useGLTF } from '@react-three/drei';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  Component,
  Suspense,
  type ReactNode,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  EquirectangularReflectionMapping,
  NoToneMapping,
  type Mesh,
} from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { BakeLoader, bakes } from './bakes';
import { Devices } from './Devices';
import { Hero } from './Hero';
import { Lens } from './Lens';
import { palettes, type ThemeName } from './palette';
import { Rig } from './Rig';
import { film, useLoading } from './store';
import { World } from './World';

/** Screenshot builds draw frames by hand, one at a time. */
const TEST = process.env.NEXT_PUBLIC_FILM_TEST === '1';

function Shoot() {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    let t = 1;
    let n = 0;
    const shot = (q: number) => {
      const el = document.querySelector<HTMLElement>('[data-film]')!;
      scrollTo({
        top: q * (el.offsetHeight - innerHeight),
        behavior: 'instant',
      });
      film.progress = q;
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
        useLoader.preload(HallLoader, `/film/env-${other}.exr`);
        useLoader.preload(BakeLoader, [
          `/film/deskOn-${other}.webp`,
          `/film/deskOff-${other}.webp`,
        ]);
        useLoader.preload(BakeLoader, `/film/hall-${other}.webp`);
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

/** Reflections: a picture of the hall itself, taken from the desk. */
function Light({ theme }: { theme: ThemeName }) {
  const p = palettes[theme];
  const dark = theme === 'dark';
  const env = useLoader(HallLoader, `/film/env-${theme}.exr`);
  const get = useThree((s) => s.get);
  useLayoutEffect(() => {
    const { scene } = get();
    scene.environment = env;
    scene.environmentIntensity = p.env;
    scene.environmentRotation.set(0, bakes.turn, 0);
  }, [env, get, p]);
  return (
    <>
      <directionalLight
        position={[-9, 17, 10]}
        intensity={p.key}
        color={dark ? '#dcecff' : '#ffffff'}
      />
      <directionalLight
        position={[12, 7, -16]}
        intensity={dark ? 2.4 : 1}
        color={dark ? '#7fb8ff' : '#ffffff'}
      />
      <directionalLight
        position={[-16, 5, -8]}
        intensity={dark ? 1.5 : 0.4}
        color={dark ? '#2fe09b' : '#d5f7ea'}
      />
    </>
  );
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
        dpr={phone ? [1, 1.4] : level === 2 ? [1, 1.75] : 1}
        frameloop={visible && !TEST ? 'always' : 'never'}
        gl={{
          antialias: phone,
          powerPreference: 'high-performance',
          toneMapping: NoToneMapping,
        }}
        camera={{ fov: 28, near: 0.4, far: 160, position: [4, 2, 5] }}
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
            <Rig still={still} />
            <Light theme={theme} />
            <World theme={theme} still={still} phone={phone} sky={sky} />
            <Devices theme={theme} still={still} />
            <Hero theme={theme} still={still} rich={rich} />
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
