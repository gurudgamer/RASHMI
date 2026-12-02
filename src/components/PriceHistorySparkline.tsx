import { useMemo, useState } from 'react';
import { area, curveMonotoneX, line, scaleLinear, scalePoint } from 'd3';
import { Product, formatINR } from '../data/catalog';

interface PricePoint {
  month: string;
  price: number;
  note: string;
}

interface PriceHistorySparklineProps {
  product: Product;
}

const CHART_W = 280;
const CHART_H = 56;
const PAD = { top: 8, right: 8, bottom: 8, left: 8 };

/**
 * Generates a deterministic 6-month price history ending in the current month,
 * illustrating Rooh by Rashmi's stable introductory pricing relative to MRP.
 */
function buildSixMonthHistory(product: Product): PricePoint[] {
  const now = new Date();
  const basePrice = product.price;

  // Deterministic subtle historical variance reflecting steady boutique pricing
  let hash = 0;
  for (let i = 0; i < product.id.length; i += 1) {
    hash = (hash * 31 + product.id.charCodeAt(i)) % 97;
  }

  // Slight earlier-season step-down on select SKUs, flat stability across recent months
  const stepDelta =
    product.price >= 700
      ? hash % 3 === 0
        ? 50
        : 0
      : product.price >= 300 && hash % 2 === 0
        ? 30
        : 0;

  const offsets = [stepDelta, stepDelta, 0, 0, 0, 0];
  const notes = [
    stepDelta > 0 ? 'Pre-offer release' : 'Introductory rate',
    stepDelta > 0 ? 'Pre-offer release' : 'Introductory rate',
    'Introductory offer',
    'Stable rate',
    'Stable rate',
    'Current price',
  ];

  const points: PricePoint[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthLabel = d.toLocaleDateString('en-IN', { month: 'short' });
    const idx = 5 - i;
    points.push({
      month: monthLabel,
      price: basePrice + offsets[idx],
      note: notes[idx],
    });
  }

  return points;
}

export function PriceHistorySparkline({ product }: PriceHistorySparklineProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const history = useMemo(() => buildSixMonthHistory(product), [product]);

  const { linePath, areaPath, mrpY, coords, minPrice, maxPrice } = useMemo(() => {
    const prices = history.map((d) => d.price);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);

    const xScale = scalePoint<string>()
      .domain(history.map((d) => d.month))
      .range([PAD.left, CHART_W - PAD.right]);

    const yMin = Math.max(0, Math.floor(minP * 0.78));
    const yMax = Math.ceil(product.mrp * 1.04);

    const yScale = scaleLinear()
      .domain([yMin, yMax])
      .range([CHART_H - PAD.bottom, PAD.top]);

    const lineGenerator = line<PricePoint>()
      .x((d) => xScale(d.month) ?? PAD.left)
      .y((d) => yScale(d.price))
      .curve(curveMonotoneX);

    const areaGenerator = area<PricePoint>()
      .x((d) => xScale(d.month) ?? PAD.left)
      .y0(CHART_H - PAD.bottom)
      .y1((d) => yScale(d.price))
      .curve(curveMonotoneX);

    const projectedCoords = history.map((d) => ({
      point: d,
      x: xScale(d.month) ?? PAD.left,
      y: yScale(d.price),
    }));

    return {
      linePath: lineGenerator(history) || '',
      areaPath: areaGenerator(history) || '',
      mrpY: yScale(product.mrp),
      coords: projectedCoords,
      minPrice: minP,
      maxPrice: maxP,
    };
  }, [history, product.mrp]);

  const inspected = activeIndex !== null ? history[activeIndex] : null;
  const isFlatStable = minPrice === maxPrice;

  return (
    <div className="mt-3.5 border border-[#E5DDD0] bg-[#FAF7F2] px-3.5 py-2.5">
      <div className="flex items-baseline justify-between gap-2 text-[0.72rem]">
        <span className="font-semibold tracking-wide text-[#87631F]">
          6-Month Price History
        </span>
        <span className="font-medium text-[#181411] tabular-nums">
          {inspected ? (
            <>
              {inspected.month}: {formatINR(inspected.price)}{' '}
              <span className="font-normal text-[#6A5E52]">
                · {inspected.note}
              </span>
            </>
          ) : isFlatStable ? (
            <span className="text-[#1E5B41]">
              Stable at {formatINR(product.price)}
            </span>
          ) : (
            <span className="text-[#1E5B41]">
              Steady {formatINR(minPrice)} – {formatINR(maxPrice)}
            </span>
          )}
        </span>
      </div>

      <div className="mt-1.5">
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          role="img"
          aria-label={`6-month price stability sparkline for ${product.name}, currently ${formatINR(product.price)} compared to MRP ${formatINR(product.mrp)}`}
          className="block h-12 w-full overflow-visible"
          onMouseLeave={() => setActiveIndex(null)}
        >
          <defs>
            <linearGradient
              id={`price-spark-${product.id}`}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#1E5B41" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#1E5B41" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Dashed MRP Reference Line */}
          <line
            x1={PAD.left}
            y1={mrpY}
            x2={CHART_W - PAD.right}
            y2={mrpY}
            stroke="#CFC4B2"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x={CHART_W - PAD.right}
            y={mrpY - 2.5}
            textAnchor="end"
            fill="#8A7F73"
            fontSize="7.5"
            className="select-none"
          >
            MRP {formatINR(product.mrp)}
          </text>

          {/* Subtle Baseline */}
          <line
            x1={PAD.left}
            y1={CHART_H - PAD.bottom}
            x2={CHART_W - PAD.right}
            y2={CHART_H - PAD.bottom}
            stroke="#E5DDD0"
            strokeWidth="1"
          />

          {/* D3 Area Fill */}
          <path d={areaPath} fill={`url(#price-spark-${product.id})`} />

          {/* D3 Sparkline Stroke */}
          <path
            d={linePath}
            fill="none"
            stroke="#1E5B41"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Monthly Data Points */}
          {coords.map(({ point, x, y }, idx) => {
            const isHovered = activeIndex === idx;
            const isLatest = idx === coords.length - 1;

            return (
              <g
                key={point.month}
                tabIndex={0}
                role="button"
                aria-label={`${point.month}: ${formatINR(point.price)} (${point.note})`}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex(null)}
                onClick={() =>
                  setActiveIndex((curr) => (curr === idx ? null : idx))
                }
                className="cursor-pointer outline-none"
              >
                {/* Wide transparent hit target for smooth hover */}
                <rect
                  x={x - 18}
                  y={0}
                  width={36}
                  height={CHART_H}
                  fill="transparent"
                />

                {isHovered && (
                  <line
                    x1={x}
                    y1={PAD.top}
                    x2={x}
                    y2={CHART_H - PAD.bottom}
                    stroke="#87631F"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                )}

                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 4 : isLatest ? 3.2 : 2.1}
                  fill={isHovered ? '#87631F' : '#1E5B41'}
                  stroke="#FAF7F2"
                  strokeWidth="1.25"
                />
              </g>
            );
          })}
        </svg>

        {/* Compact Month Axis Labels */}
        <div
          className="mt-0.5 flex items-center justify-between text-[0.65rem] text-[#7A6F64] tabular-nums"
          aria-hidden="true"
        >
          {history.map((point, idx) => (
            <span
              key={point.month}
              className={
                activeIndex === idx || (activeIndex === null && idx === history.length - 1)
                  ? 'font-semibold text-[#181411]'
                  : undefined
              }
            >
              {point.month}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
