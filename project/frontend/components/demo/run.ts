/**
 * Demo mode, for recordings and for a screen on a stand: open any page with
 * `?demo=1` and the site shows itself, page after page, in a loop.
 * `&speed=1.5` makes it faster. Nothing on the site links to it.
 */
const PAGES = [
  '/',
  '/work',
  '/work/carrierscout',
  '/work/eigendots',
  '/services',
  '/about',
  '/contact',
];
/** Screens per second. */
const PACE = 0.28;
/** Seconds without a touch before it goes on. */
const REST = 10;

const nap = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Starts the loop. Returns the way to stop it. */
export function run(go: (path: string) => void) {
  const query = new URLSearchParams(location.search);
  const speed = Math.min(20, Math.max(0.2, Number(query.get('speed')) || 1));
  const at = (path: string) =>
    `${path}?demo=1${speed === 1 ? '' : `&speed=${speed}`}`;
  const root = document.documentElement;
  let on = true;
  let quiet = 0;

  const veil = document.createElement('div');
  veil.setAttribute('aria-hidden', 'true');
  veil.style.cssText =
    'position:fixed;inset:0;z-index:70;background:#09090d;opacity:0;pointer-events:none;transition:opacity .6s ease';
  document.body.append(veil);

  // Someone touched it: let them look around, then go on from there.
  const touched = () => {
    quiet = performance.now() + REST * 1000;
    root.dataset.demo = 'paused';
  };
  const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  inputs.forEach((e) => addEventListener(e, touched, { passive: true }));

  // Keep the screen from going to sleep.
  let lock: WakeLockSentinel | undefined;
  const awake = () => {
    if (document.visibilityState === 'visible')
      navigator.wakeLock?.request('screen').then(
        (l) => (lock = l),
        () => undefined,
      );
  };
  awake();
  document.addEventListener('visibilitychange', awake);

  const until = async (done: () => boolean, most: number) => {
    const end = performance.now() + most;
    while (on && !done() && performance.now() < end) await nap(100);
  };

  /** Scrolls from where the page is to its end, at one steady speed. */
  const scroll = () =>
    new Promise<void>((done) => {
      let y = scrollY;
      let v = 0;
      let last = performance.now();
      const tick = (now: number) => {
        if (!on) return done();
        const dt = Math.min(0.2, (now - last) / 1000);
        last = now;
        if (now < quiet) {
          y = scrollY;
          v = 0;
        } else {
          root.dataset.demo = 'on';
          v += (1 - v) * Math.min(1, dt * 1.6);
          y += v * PACE * speed * innerHeight * dt;
          const end = root.scrollHeight - innerHeight;
          scrollTo({ top: Math.min(y, end), behavior: 'instant' });
          if (y >= end) return done();
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

  const loop = async () => {
    let k = Math.max(0, PAGES.indexOf(location.pathname));
    root.dataset.demo = 'on';
    while (on) {
      await until(() => !document.querySelector('.splash'), 20000);
      veil.style.opacity = '0';
      await nap(2600 / speed);
      await scroll();
      await nap(2200 / speed);
      await until(() => performance.now() > quiet, REST * 2000);
      if (!on) return;
      veil.style.opacity = '1';
      await nap(700);
      k = (k + 1) % PAGES.length;
      const next = PAGES[k]!;
      if (k === 0) {
        // A fresh start of the page each round, so it can run for days. Not
        // while the connection is down: then the loaded pages go on.
        const up = await fetch('/robots.txt', { cache: 'no-store' }).then(
          (r) => r.ok,
          () => false,
        );
        if (up) return location.replace(at(next));
      }
      go(at(next));
      await until(() => location.pathname === next, 15000);
      scrollTo({ top: 0, behavior: 'instant' });
      await nap(900);
    }
  };
  void loop();

  return () => {
    on = false;
    veil.remove();
    delete root.dataset.demo;
    inputs.forEach((e) => removeEventListener(e, touched));
    document.removeEventListener('visibilitychange', awake);
    void lock?.release();
  };
}
