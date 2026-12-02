import { FragranceIntensity } from '../data/catalog';

interface IntensityScaleProps {
  intensity: FragranceIntensity;
  variant?: 'compact' | 'detailed';
}

const INTENSITY_META: Record<
  FragranceIntensity,
  { level: 1 | 2 | 3; detail: string }
> = {
  Light: {
    level: 1,
    detail: 'Airy, crisp, and close to the skin',
  },
  Moderate: {
    level: 2,
    detail: 'Balanced warmth with a graceful, composed trail',
  },
  Intense: {
    level: 3,
    detail: 'Deep, rich projection built to linger for hours',
  },
};

const TIERS: FragranceIntensity[] = ['Light', 'Moderate', 'Intense'];

export function IntensityScale({
  intensity,
  variant = 'compact',
}: IntensityScaleProps) {
  const { level, detail } = INTENSITY_META[intensity];

  if (variant === 'detailed') {
    return (
      <div
        role="img"
        aria-label={`Fragrance intensity: ${intensity} (${level} of 3) — ${detail}`}
        className="space-y-2"
      >
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-sans text-xs font-semibold tracking-wider text-[#87631F]">
            Fragrance Intensity
          </span>
          <span className="text-xs font-semibold text-[#181411]">
            {intensity}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
          {TIERS.map((tier, idx) => {
            const active = idx < level;
            const isCurrent = tier === intensity;
            return (
              <div key={tier} className="space-y-1">
                <div
                  className={`h-1.5 w-full transition-colors ${
                    active ? 'bg-[#87631F]' : 'bg-[#E5DDD0]'
                  }`}
                />
                <span
                  className={`block text-[0.7rem] ${
                    isCurrent
                      ? 'font-semibold text-[#181411]'
                      : 'text-[#7A6F64]'
                  }`}
                >
                  {tier}
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-[#5E5348]">{detail}</p>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Fragrance intensity: ${intensity} (${level} of 3)`}
      className="flex items-center justify-between gap-3 text-xs"
    >
      <span className="text-[#5E5348]">Intensity</span>
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          {[1, 2, 3].map((step) => (
            <span
              key={step}
              className={`h-[5px] w-4 transition-colors ${
                step <= level ? 'bg-[#87631F]' : 'bg-[#E5DDD0]'
              }`}
            />
          ))}
        </span>
        <span className="font-medium text-[#181411]">{intensity}</span>
      </div>
    </div>
  );
}
