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
        background: '#0b1f3a',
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
        <svg width="76" height="68" viewBox="0 0 76 68">
          <path d="M30 0h17l29 68H58L38.500 22 19 68H1z" fill="#fff" />
          <path d="M33 46h20l-6 13H27z" fill="#1fd18b" />
        </svg>
        <div style={{ display: 'flex', fontSize: 36 }}>
          Abdullah Ahmad, senior AI and full-stack engineer
        </div>
      </div>
    </div>,
    size,
  );
}
