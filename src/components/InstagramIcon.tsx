import { useState } from 'react';
import { Instagram } from 'lucide-react';
import { BRAND_INSTAGRAM_ICON_SRC } from '../data/catalog';

interface InstagramIconProps {
  className?: string;
  size?: number;
  decorative?: boolean;
}

export function InstagramIcon({
  className = 'h-4 w-4 shrink-0',
  size = 16,
  decorative = true,
}: InstagramIconProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <Instagram
        className={className}
        aria-hidden={decorative || undefined}
      />
    );
  }

  return (
    <img
      src={BRAND_INSTAGRAM_ICON_SRC}
      alt={decorative ? '' : 'Instagram'}
      width={size}
      height={size}
      aria-hidden={decorative || undefined}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-contain select-none`}
    />
  );
}
