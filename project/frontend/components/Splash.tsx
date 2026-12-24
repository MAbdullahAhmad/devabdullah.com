'use client';

import { useEffect, useState } from 'react';
import { profile } from '@/content/profile';
import { useLoading } from '@/film/store';

let seen = false;

/**
 * First screen: a drop of liquid glass slides over the name while the 3D
 * scene loads. Built with CSS only, so it costs almost nothing.
 */
export function Splash() {
  const ready = useLoading((s) => s.ready);
  const [step, setStep] = useState<'on' | 'out' | 'gone'>(() =>
    seen ? 'gone' : 'on',
  );
  const [waited, setWaited] = useState(false);
  const [late, setLate] = useState(false);

  useEffect(() => {
    // Long enough to read the name, short enough not to be in the way.
    const least = setTimeout(() => setWaited(true), 1500);
    const most = setTimeout(() => setLate(true), 8000);
    return () => {
      clearTimeout(least);
      clearTimeout(most);
    };
  }, []);

  const leave = (ready && waited) || late;
  useEffect(() => {
    if (!leave) return;
    seen = true;
    const a = setTimeout(() => setStep('out'), 0);
    const b = setTimeout(() => setStep('gone'), 1050);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [leave]);

  useEffect(() => {
    if (step !== 'on') return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = '';
    };
  }, [step]);

  if (step === 'gone') return null;
  const name = profile.name;
  return (
    <>
      <div
        className={`splash${step === 'out' ? ' out' : ''}`}
        aria-hidden="true"
      >
        <i className="splash-light" />
        <i className="splash-light" />
        <div className="splash-stage">
          <span className="splash-name splash-ghost">{name}</span>
          <i className="bead" />
          <div className="drop">
            <div className="drop-squash">
              <div className="drop-skin">
                <div className="drop-still">
                  <span className="splash-name drop-text fringe-a">
                    <span>{name}</span>
                  </span>
                  <span className="splash-name drop-text fringe-b">
                    <span>{name}</span>
                  </span>
                  <span className="splash-name drop-text">
                    <span>{name}</span>
                  </span>
                  <i className="drop-shine" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="splash-foot">
          <span>{profile.role}</span>
          <span className="splash-bar">
            <i />
          </span>
        </div>
      </div>
      {step === 'out' && <i className="splash-ring" aria-hidden="true" />}
      <noscript>
        <style>{'.splash{display:none}'}</style>
      </noscript>
    </>
  );
}
