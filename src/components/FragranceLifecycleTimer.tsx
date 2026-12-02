import { PointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { FragranceIntensity, LifecycleStage, Product } from '../data/catalog';
import { InteractiveNotesText } from './InteractiveNotesText';

interface FragranceLifecycleTimerProps {
  product: Product;
}

const TOTAL_HOURS = 10;
const HOUR_TICKS = [0, 2, 4, 6, 8, 10];
const CHART_WIDTH = 600;
const CHART_HEIGHT = 112;
const BASELINE_Y = 98;
const PEAK_Y = 16;

interface StageCurveValues {
  top: number;
  heart: number;
  base: number;
}

/**
 * Evaluates smooth normalized intensity (0..1) of Top, Heart, and Base notes
 * at any hour `h` on the 0..10 hour scale, subtly tailored to product intensity.
 */
function evaluateNoteCurves(
  hour: number,
  intensity: FragranceIntensity
): StageCurveValues {
  const clamped = Math.min(TOTAL_HOURS, Math.max(0, hour));

  // Top notes burst immediately (0h -> peak ~0.55h) and taper smoothly by ~3.2h
  const topRise = Math.min(1, clamped / 0.35);
  const topDecay = Math.exp(-Math.pow(Math.max(0, clamped - 0.45) / 1.35, 1.8));
  const top = clamped === 0 ? 0.42 : topRise * topDecay;

  // Heart notes emerge around 0.6h, peak between 2.8h and 4.4h, soften after 7.5h
  const heartCenter = 3.5;
  const heartWidth = intensity === 'Light' ? 2.15 : 2.45;
  const heart =
    clamped < 0.15
      ? 0.04
      : Math.exp(-Math.pow((clamped - heartCenter) / heartWidth, 2)) * 0.96;

  // Base notes warm up gradually from ~2h and sustain through hour 10
  const basePeak =
    intensity === 'Intense' ? 0.96 : intensity === 'Moderate' ? 0.86 : 0.72;
  const baseRise = 1 / (1 + Math.exp(-(clamped - 4.1) * 1.05));
  const lateFadeRate =
    intensity === 'Intense' ? 0.025 : intensity === 'Moderate' ? 0.05 : 0.085;
  const lateFade =
    clamped > 7.5 ? 1 - (clamped - 7.5) * lateFadeRate : 1;
  const base = Math.max(0, Math.min(1, baseRise * basePeak * lateFade));

  return { top, heart, base };
}

function buildSvgCurvePaths(intensity: FragranceIntensity) {
  const steps = 60;
  const topPts: [number, number][] = [];
  const heartPts: [number, number][] = [];
  const basePts: [number, number][] = [];

  for (let i = 0; i <= steps; i += 1) {
    const h = (i / steps) * TOTAL_HOURS;
    const x = (h / TOTAL_HOURS) * CHART_WIDTH;
    const { top, heart, base } = evaluateNoteCurves(h, intensity);
    const toY = (v: number) => BASELINE_Y - v * (BASELINE_Y - PEAK_Y);

    topPts.push([x, toY(top)]);
    heartPts.push([x, toY(heart)]);
    basePts.push([x, toY(base)]);
  }

  const toStroke = (pts: [number, number][]) =>
    pts
      .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(' ');

  const toArea = (pts: [number, number][]) =>
    `${toStroke(pts)} L ${CHART_WIDTH} ${BASELINE_Y} L 0 ${BASELINE_Y} Z`;

  return {
    topStroke: toStroke(topPts),
    topArea: toArea(topPts),
    heartStroke: toStroke(heartPts),
    heartArea: toArea(heartPts),
    baseStroke: toStroke(basePts),
    baseArea: toArea(basePts),
  };
}

function getStageForHour(
  stages: [LifecycleStage, LifecycleStage, LifecycleStage],
  hour: number
): { stage: LifecycleStage; index: 0 | 1 | 2 } {
  if (hour < stages[0].endHour) return { stage: stages[0], index: 0 };
  if (hour < stages[1].endHour) return { stage: stages[1], index: 1 };
  return { stage: stages[2], index: 2 };
}

const HOUR_CHECKPOINTS = [
  { label: '0h Glide', hour: 0.3 },
  { label: '1.5h Transition', hour: 1.5 },
  { label: '4h Heart Peak', hour: 4.0 },
  { label: '7h Base Anchor', hour: 7.0 },
  { label: '10h Skin Trail', hour: 9.8 },
];

export function FragranceLifecycleTimer({
  product,
}: FragranceLifecycleTimerProps) {
  const [elapsedHour, setElapsedHour] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(false);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  // Reset timeline whenever switching to a different product
  useEffect(() => {
    setElapsedHour(0.5);
    setIsPlaying(false);
  }, [product.id]);

  // Smooth real-time evolution preview across the 10-hour arc (~8.5s full cycle)
  useEffect(() => {
    if (!isPlaying) return;

    let frameId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dtSec = (now - lastTs) / 1000;
      lastTs = now;
      setElapsedHour((prev) => {
        const next = prev + dtSec * 1.18;
        if (next >= TOTAL_HOURS) {
          setIsPlaying(false);
          return TOTAL_HOURS;
        }
        return next;
      });
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying]);

  const svgPaths = useMemo(
    () => buildSvgCurvePaths(product.intensity),
    [product.intensity]
  );

  const liveValues = useMemo(
    () => evaluateNoteCurves(elapsedHour, product.intensity),
    [elapsedHour, product.intensity]
  );

  const { stage: activeStage, index: activeIndex } = getStageForHour(
    product.lifecycle,
    elapsedHour
  );

  const playheadPct = Math.min(100, Math.max(0, (elapsedHour / TOTAL_HOURS) * 100));
  const playheadX = (elapsedHour / TOTAL_HOURS) * CHART_WIDTH;
  const toY = (v: number) => BASELINE_Y - v * (BASELINE_Y - PEAK_Y);

  // Compute relative share across Top / Heart / Base at current hour
  const totalPresence = Math.max(
    0.001,
    liveValues.top + liveValues.heart + liveValues.base
  );
  const shares = [
    Math.round((liveValues.top / totalPresence) * 100),
    Math.round((liveValues.heart / totalPresence) * 100),
    0,
  ];
  shares[2] = Math.max(0, 100 - shares[0] - shares[1]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (elapsedHour >= TOTAL_HOURS - 0.05) {
      setElapsedHour(0);
    }
    setIsPlaying(true);
  };

  const handleJumpToStage = (stage: LifecycleStage) => {
    setIsPlaying(false);
    const midpoint =
      stage.startHour === 0
        ? 0.6
        : Math.min(TOTAL_HOURS, (stage.startHour + stage.endHour) / 2);
    setElapsedHour(Number(midpoint.toFixed(1)));
  };

  const updateHourFromPointer = (clientX: number) => {
    const el = chartContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setIsPlaying(false);
    setElapsedHour(Number((ratio * TOTAL_HOURS).toFixed(1)));
  };

  const handleChartPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateHourFromPointer(e.clientX);
  };

  const handleChartPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateHourFromPointer(e.clientX);
  };

  const handleChartPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <section
      id="product-lifecycle-timer"
      aria-labelledby="lifecycle-timer-heading"
      className="border-t border-[#E5DDD0] bg-[#FAF7F2] px-6 py-6 sm:px-8 sm:py-7"
    >
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-base italic text-[#87631F]">
            10-Hour Scent Evolution
          </p>
          <h3
            id="lifecycle-timer-heading"
            className="font-display text-2xl font-semibold text-[#181411]"
          >
            Fragrance Lifecycle Timer
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex min-h-[36px] items-center gap-1.5 bg-[#181411] px-3.5 py-1.5 text-xs font-semibold text-[#F8F5F0] transition-colors hover:bg-[#2F2721] cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 text-[#D4B26A]" aria-hidden="true" />
                <span>Pause Timer</span>
              </>
            ) : (
              <>
                <Play
                  className="h-3.5 w-3.5 translate-x-0.5 text-[#D4B26A]"
                  aria-hidden="true"
                />
                <span>
                  {elapsedHour >= TOTAL_HOURS - 0.05
                    ? 'Replay 10h Arc'
                    : 'Play 10h Evolution'}
                </span>
              </>
            )}
          </button>

          {elapsedHour > 0 && !isPlaying && (
            <button
              type="button"
              onClick={() => setElapsedHour(0)}
              aria-label="Reset timer to hour zero"
              className="flex h-[36px] w-[36px] items-center justify-center border border-[#DFD5C5] bg-white text-[#5E5348] transition-colors hover:border-[#181411] hover:text-[#181411] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive 10-Hour Evolution Curve & Scrubber */}
      <div className="mt-5 border border-[#E5DDD0] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 font-semibold text-[#181411] tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[#87631F]" aria-hidden="true" />
            <span>
              Hour {elapsedHour.toFixed(1)} of {TOTAL_HOURS}.0
            </span>
          </div>

          {/* Inline Curve Color Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[0.7rem] text-[#5E5348] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 bg-[#C89F48]"
                aria-hidden="true"
              />
              <span>Top {shares[0]}%</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 bg-[#87631F]"
                aria-hidden="true"
              />
              <span>Heart {shares[1]}%</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 bg-[#181411]"
                aria-hidden="true"
              />
              <span>Base {shares[2]}%</span>
            </span>
          </div>
        </div>

        {/* Direct-Scrubbable SVG Scent Evolution Curves */}
        <div
          ref={chartContainerRef}
          onPointerDown={handleChartPointerDown}
          onPointerMove={handleChartPointerMove}
          onPointerUp={handleChartPointerUp}
          className="relative mt-3.5 h-28 w-full select-none touch-none cursor-ew-resize"
        >
          <svg
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Stage zone dividers at 1.5h and 5.5h */}
            <line
              x1={90}
              y1={12}
              x2={90}
              y2={BASELINE_Y}
              stroke="#ECE5D9"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <line
              x1={330}
              y1={12}
              x2={330}
              y2={BASELINE_Y}
              stroke="#ECE5D9"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Horizontal elevation grid hairlines */}
            <line
              x1="0"
              y1="28"
              x2={CHART_WIDTH}
              y2="28"
              stroke="#F4EFE6"
              strokeWidth="1"
            />
            <line
              x1="0"
              y1="62"
              x2={CHART_WIDTH}
              y2="62"
              stroke="#F4EFE6"
              strokeWidth="1"
            />
            <line
              x1="0"
              y1={BASELINE_Y}
              x2={CHART_WIDTH}
              y2={BASELINE_Y}
              stroke="#DFD5C5"
              strokeWidth="1"
            />

            {/* Top Notes Curve */}
            <path
              d={svgPaths.topArea}
              fill="#D4B26A"
              fillOpacity={activeIndex === 0 ? 0.3 : 0.11}
              className="transition-[fill-opacity] duration-200"
            />
            <path
              d={svgPaths.topStroke}
              fill="none"
              stroke="#C89F48"
              strokeWidth={activeIndex === 0 ? 2.4 : 1.35}
            />

            {/* Heart Notes Curve */}
            <path
              d={svgPaths.heartArea}
              fill="#87631F"
              fillOpacity={activeIndex === 1 ? 0.24 : 0.09}
              className="transition-[fill-opacity] duration-200"
            />
            <path
              d={svgPaths.heartStroke}
              fill="none"
              stroke="#87631F"
              strokeWidth={activeIndex === 1 ? 2.4 : 1.35}
            />

            {/* Base Notes Curve */}
            <path
              d={svgPaths.baseArea}
              fill="#181411"
              fillOpacity={activeIndex === 2 ? 0.18 : 0.06}
              className="transition-[fill-opacity] duration-200"
            />
            <path
              d={svgPaths.baseStroke}
              fill="none"
              stroke="#181411"
              strokeWidth={activeIndex === 2 ? 2.4 : 1.35}
            />

            {/* Live Playhead Vertical Rule */}
            <line
              x1={playheadX}
              y1={10}
              x2={playheadX}
              y2={BASELINE_Y}
              stroke="#87631F"
              strokeWidth="1.25"
            />

            {/* Live Riding Markers on Each Curve */}
            <circle
              cx={playheadX}
              cy={toY(liveValues.top)}
              r={activeIndex === 0 ? 4.5 : 3}
              fill="#C89F48"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <circle
              cx={playheadX}
              cy={toY(liveValues.heart)}
              r={activeIndex === 1 ? 4.5 : 3}
              fill="#87631F"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <circle
              cx={playheadX}
              cy={toY(liveValues.base)}
              r={activeIndex === 2 ? 4.5 : 3}
              fill="#181411"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </svg>

          {/* Top-Edge Playhead Diamond */}
          <span
            className="pointer-events-none absolute top-[6px] h-2.5 w-2.5 -translate-x-1/2 rotate-45 border border-[#D4B26A] bg-[#181411]"
            style={{ left: `${playheadPct}%` }}
            aria-hidden="true"
          />
        </div>

        {/* Accessible Range Scrubber */}
        <div className="mt-1">
          <label className="block">
            <span className="sr-only">
              Scrub through the 10-hour fragrance lifecycle
            </span>
            <input
              type="range"
              min={0}
              max={TOTAL_HOURS}
              step={0.1}
              value={elapsedHour}
              onChange={(e) => {
                setIsPlaying(false);
                setElapsedHour(parseFloat(e.target.value));
              }}
              aria-valuetext={`Hour ${elapsedHour.toFixed(1)} — ${activeStage.label}: ${activeStage.notes}`}
              className="h-1.5 w-full cursor-pointer appearance-none bg-[#E5DDD0] accent-[#87631F]"
            />
          </label>

          <div
            className="mt-1.5 flex items-center justify-between text-[0.7rem] text-[#7A6F64] tabular-nums"
            aria-hidden="true"
          >
            {HOUR_TICKS.map((hr) => (
              <span key={hr}>{hr}h</span>
            ))}
          </div>
        </div>

        {/* Quick Checkpoint Buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#F1ECE3] pt-3">
          {HOUR_CHECKPOINTS.map((cp) => {
            const isNear = Math.abs(elapsedHour - cp.hour) <= 0.35;
            return (
              <button
                key={cp.label}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setElapsedHour(cp.hour);
                }}
                className={`border px-2.5 py-1 text-[0.7rem] font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  isNear
                    ? 'border-[#181411] bg-[#181411] text-[#D4B26A]'
                    : 'border-[#E5DDD0] bg-[#FAF7F2] text-[#5E5348] hover:border-[#87631F] hover:text-[#181411]'
                }`}
              >
                {cp.label}
              </button>
            );
          })}
        </div>

        {/* Active Stage Sensory Readout */}
        <div
          aria-live="polite"
          className="mt-3.5 border-t border-[#EEE8DD] pt-3.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm leading-relaxed text-[#181411]">
              <strong className="font-semibold text-[#87631F]">
                {activeStage.label}:
              </strong>{' '}
              <InteractiveNotesText text={activeStage.notes} />
            </p>
            <span className="text-[0.7rem] font-medium text-[#7A6F64] tabular-nums">
              {activeStage.windowLabel}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#5E5348]">
            {activeStage.impression}
          </p>
        </div>
      </div>

      {/* 3-Stage Clickable Timeline Breakdown */}
      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {product.lifecycle.map((stage, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={stage.label}
              type="button"
              onClick={() => handleJumpToStage(stage)}
              aria-pressed={isActive}
              className={`border p-3.5 text-left transition-colors duration-150 cursor-pointer ${
                isActive
                  ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                  : 'border-[#E5DDD0] bg-white text-[#181411] hover:border-[#87631F]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`text-xs font-semibold ${
                    isActive ? 'text-[#D4B26A]' : 'text-[#87631F]'
                  }`}
                >
                  0{idx + 1}. {stage.label}
                </span>
                <span
                  className={`text-[0.7rem] tabular-nums ${
                    isActive ? 'text-[#C9BFA9]' : 'text-[#7A6F64]'
                  }`}
                >
                  {stage.windowLabel}
                </span>
              </div>

              {/* Subtle live presence progress meter */}
              <div
                className={`mt-2 h-1 w-full ${
                  isActive ? 'bg-[#2E2720]' : 'bg-[#EFE9DE]'
                }`}
                aria-hidden="true"
              >
                <div
                  className={`h-full transition-[width] duration-150 ${
                    isActive ? 'bg-[#D4B26A]' : 'bg-[#87631F]/70'
                  }`}
                  style={{ width: `${shares[idx]}%` }}
                />
              </div>

              <p
                className={`mt-2 text-xs leading-relaxed ${
                  isActive ? 'text-[#EAE3D5]' : 'text-[#5E5348]'
                }`}
              >
                {stage.notes}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
