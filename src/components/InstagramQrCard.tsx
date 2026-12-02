import { useMemo } from 'react';
import QRCode from 'qrcode';
import { ExternalLink } from 'lucide-react';
import {
  BRAND_INSTAGRAM_HANDLE,
  BRAND_INSTAGRAM_URL,
} from '../data/catalog';
import { InstagramIcon } from './InstagramIcon';

interface InstagramQrCardProps {
  variant?: 'dark' | 'light';
  size?: number;
  className?: string;
}

export function InstagramQrCard({
  variant = 'dark',
  size = 112,
  className = '',
}: InstagramQrCardProps) {
  const qrData = useMemo(() => {
    const qr = QRCode.create(BRAND_INSTAGRAM_URL, {
      errorCorrectionLevel: 'M',
    });
    const moduleCount = qr.modules.size;
    const rects: string[] = [];

    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount; col += 1) {
        if (qr.modules.get(row, col)) {
          rects.push(`M${col},${row}h1v1h-1z`);
        }
      }
    }

    return {
      moduleCount,
      pathD: rects.join(''),
    };
  }, []);

  const quietZone = 3;
  const viewBoxSize = qrData.moduleCount + quietZone * 2;
  const isDark = variant === 'dark';

  return (
    <div
      className={`flex items-center gap-4 border p-3.5 ${
        isDark
          ? 'border-[#2F2721] bg-[#1A1512] text-[#F7F2E8]'
          : 'border-[#DFD5C5] bg-[#FAF7F2] text-[#181411]'
      } ${className}`}
    >
      <a
        href={BRAND_INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Scan or open QR code to visit ${BRAND_INSTAGRAM_HANDLE} on Instagram`}
        className={`block shrink-0 border p-1.5 transition-colors ${
          isDark
            ? 'border-[#D4B26A]/45 bg-[#FAF7F2] hover:border-[#D4B26A]'
            : 'border-[#DFD5C5] bg-white hover:border-[#87631F]'
        }`}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={`QR code linking to ${BRAND_INSTAGRAM_HANDLE} on Instagram`}
          className="block"
        >
          <rect
            x="0"
            y="0"
            width={viewBoxSize}
            height={viewBoxSize}
            fill="#FAF7F2"
          />
          <g transform={`translate(${quietZone}, ${quietZone})`}>
            <path d={qrData.pathD} fill="#14110F" />
          </g>
        </svg>
      </a>

      <div className="min-w-0 flex-1">
        <div
          className={`flex items-center gap-1.5 text-xs font-semibold ${
            isDark ? 'text-[#D4B26A]' : 'text-[#87631F]'
          }`}
        >
          <InstagramIcon className="h-4 w-4 shrink-0" size={16} />
          <span>Instagram</span>
        </div>

        <p
          className={`mt-1 font-display text-lg font-semibold leading-tight ${
            isDark ? 'text-[#F7F2E8]' : 'text-[#181411]'
          }`}
        >
          {BRAND_INSTAGRAM_HANDLE}
        </p>

        <p
          className={`mt-1 text-xs leading-relaxed ${
            isDark ? 'text-[#A89E8E]' : 'text-[#5E5348]'
          }`}
        >
          Scan with your phone camera for new attar launches, gift hampers, and
          layering reels.
        </p>

        <a
          href={BRAND_INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 transition-colors whitespace-nowrap ${
            isDark
              ? 'text-[#F7F2E8] decoration-[#D4B26A]/60 hover:text-[#D4B26A]'
              : 'text-[#181411] decoration-[#87631F]/60 hover:text-[#87631F]'
          }`}
        >
          <span>Open Instagram</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
