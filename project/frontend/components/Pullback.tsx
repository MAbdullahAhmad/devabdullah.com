import Image, { type StaticImageData } from 'next/image';
import type { CSSProperties } from 'react';

/**
 * Starts close on the detail that matters, then pulls back to the whole
 * screen as the visitor scrolls. The movement is in `.pull img`.
 */
export function Pullback({
  src,
  alt,
  caption,
  from = 1.5,
}: {
  src: StaticImageData;
  alt: string;
  caption?: string;
  from?: number;
}) {
  return (
    <figure>
      <div className="glass rounded-[clamp(18px,2.4vw,36px)] p-[clamp(6px,.8vw,12px)]">
        <div className="pull rounded-[clamp(13px,1.8vw,26px)]!">
          <Image
            src={src}
            alt={alt}
            sizes="(max-width: 1680px) 92vw, 1560px"
            style={{ '--from': from } as CSSProperties}
          />
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
