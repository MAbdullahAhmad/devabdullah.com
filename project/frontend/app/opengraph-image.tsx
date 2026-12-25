import { ImageResponse } from 'next/og';

export const alt = 'Abdullah Ahmad. The demo is the easy part.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background:
          'linear-gradient(120deg, #05061c 30%, #1b2a9e 78%, #2f43ea 110%)',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 76,
      }}
    >
      <div
        style={{
          display: 'flex',
          fontSize: 128,
          lineHeight: 1,
          letterSpacing: -6,
          maxWidth: 950,
        }}
      >
        The demo is the easy part.
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
        <div style={{ display: 'flex', fontSize: 36 }}>
          Abdullah Ahmad, senior AI and full-stack engineer
        </div>
      </div>
    </div>,
    size,
  );
}
