import { useEffect, useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoInterpolate, geoNaturalEarth1, geoPath, select, zoom, zoomIdentity, type D3ZoomEvent, type ZoomBehavior } from 'd3';
import { feature } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { ArrowUpRight, Compass, Minus, Plus, RotateCcw } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/catalog';
import {
  BOTANICAL_ORIGINS,
  BotanicalOrigin,
  ROOH_ATELIER_HUB,
} from '../data/botanicalOrigins';
import { InteractiveNotesText } from './InteractiveNotesText';

interface BotanicalOriginsMapProps {
  onOpenProduct: (product: Product) => void;
}

const MAP_WIDTH = 920;
const MAP_HEIGHT = 470;

// Curated SVG label offsets [dx, dy, anchor] so nearby Indian & South Asian pins stay legible
const LABEL_OFFSETS: Record<
  string,
  { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' }
> = {
  'assam-oud': { dx: 11, dy: -6, anchor: 'start' },
  'pushkar-rose-tuberose': { dx: -11, dy: -8, anchor: 'end' },
  'mysuru-malabar': { dx: -11, dy: 4, anchor: 'end' },
  'calabria-mediterranean': { dx: 0, dy: -13, anchor: 'middle' },
  'arabian-highlands': { dx: -11, dy: 4, anchor: 'end' },
  'ceylon-cinnamon': { dx: 11, dy: 11, anchor: 'start' },
  'madagascar-vanilla': { dx: 11, dy: 4, anchor: 'start' },
  'americas-tobacco-tonka': { dx: 0, dy: -13, anchor: 'middle' },
};

const ATTAR_FILTER_OPTIONS = PRODUCTS.filter((p) => p.category === 'attar');

function buildGeodesicLine(
  from: [number, number],
  to: [number, number],
  steps = 28
) {
  const interpolator = geoInterpolate(from, to);
  const coordinates: [number, number][] = [];
  for (let i = 0; i <= steps; i += 1) {
    coordinates.push(interpolator(i / steps));
  }
  return {
    type: 'LineString' as const,
    coordinates,
  };
}

export function BotanicalOriginsMap({
  onOpenProduct,
}: BotanicalOriginsMapProps) {
  const [selectedOriginId, setSelectedOriginId] = useState<string>(
    BOTANICAL_ORIGINS[0].id
  );
  const [hoveredOriginId, setHoveredOriginId] = useState<string | null>(null);
  const [selectedAttarId, setSelectedAttarId] = useState<string>('all');
  const [zoomScale, setZoomScale] = useState<number>(1);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const mapGroupRef = useRef<SVGGElement | null>(null);
  const zoomBehaviorRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(
    null
  );

  // Decode world-atlas TopoJSON once via topojson-client
  const worldFeatures = useMemo(() => {
    const topology = countriesAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const geo = feature(
      topology,
      topology.objects.countries
    ) as unknown as FeatureCollection<Geometry>;
    // Filter out Antarctica (010) for balanced editorial framing
    return {
      ...geo,
      features: geo.features.filter((f) => String(f.id) !== '010'),
    };
  }, []);

  // Build D3 Natural Earth projection & path generator
  const { projection, pathGenerator, graticulePath, hubPoint } = useMemo(() => {
    const proj = geoNaturalEarth1()
      .fitExtent(
        [
          [16, 22],
          [MAP_WIDTH - 16, MAP_HEIGHT - 20],
        ],
        worldFeatures
      );
    const pathGen = geoPath(proj);
    const graticule = pathGen(geoGraticule10()) || '';
    const hub = proj(ROOH_ATELIER_HUB.coordinates) || [0, 0];

    return {
      projection: proj,
      pathGenerator: pathGen,
      graticulePath: graticule,
      hubPoint: hub,
    };
  }, [worldFeatures]);

  // Precompute projected coordinates & geodesic route paths for all 8 origins
  const originGeometry = useMemo(() => {
    return BOTANICAL_ORIGINS.map((origin) => {
      const point = projection(origin.coordinates) || [0, 0];
      const arcLine = buildGeodesicLine(
        origin.coordinates,
        ROOH_ATELIER_HUB.coordinates
      );
      const arcPath = pathGenerator(arcLine) || '';
      return { origin, point, arcPath };
    });
  }, [projection, pathGenerator]);

  // Set up interactive D3 pan & zoom on the SVG canvas
  useEffect(() => {
    const svgEl = svgRef.current;
    const gEl = mapGroupRef.current;
    if (!svgEl || !gEl) return;

    const svgSelection = select(svgEl);
    const gSelection = select(gEl);

    const zoomBehavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 4.5])
      .translateExtent([
        [-60, -40],
        [MAP_WIDTH + 60, MAP_HEIGHT + 40],
      ])
      .on('zoom', (event: D3ZoomEvent<SVGSVGElement, unknown>) => {
        gSelection.attr('transform', event.transform.toString());
        setZoomScale(event.transform.k);
      });

    svgSelection.call(zoomBehavior);
    // Prevent hijacking vertical page scroll unless user explicitly zooms via buttons or pinch
    svgSelection.on('wheel.zoom', null);
    zoomBehaviorRef.current = zoomBehavior;

    return () => {
      svgSelection.on('.zoom', null);
    };
  }, []);

  const handleZoomBy = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    select(svgRef.current)
      .transition()
      .duration(350)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetView = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    select(svgRef.current)
      .transition()
      .duration(450)
      .call(zoomBehaviorRef.current.transform, zoomIdentity);
  };

  const handleFocusSubcontinent = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const center = projection([74, 21]) || [MAP_WIDTH / 2, MAP_HEIGHT / 2];
    const scale = 2.65;
    const tx = MAP_WIDTH / 2 - center[0] * scale;
    const ty = MAP_HEIGHT / 2 - center[1] * scale;
    select(svgRef.current)
      .transition()
      .duration(550)
      .call(
        zoomBehaviorRef.current.transform,
        zoomIdentity.translate(tx, ty).scale(scale)
      );
  };

  const matchingOriginIds = useMemo(() => {
    if (selectedAttarId === 'all') {
      return new Set(BOTANICAL_ORIGINS.map((o) => o.id));
    }
    return new Set(
      BOTANICAL_ORIGINS.filter((o) =>
        o.productIds.includes(selectedAttarId)
      ).map((o) => o.id)
    );
  }, [selectedAttarId]);

  const highlightedCountryIds = useMemo(() => {
    const ids = new Set<string>();
    for (const origin of BOTANICAL_ORIGINS) {
      if (matchingOriginIds.has(origin.id)) {
        ids.add(origin.countryIsoNumeric);
      }
    }
    // Always softly highlight India (home atelier)
    ids.add('356');
    return ids;
  }, [matchingOriginIds]);

  const handleSelectAttarFilter = (attarId: string) => {
    setSelectedAttarId(attarId);
    if (attarId === 'all') return;
    const firstMatch = BOTANICAL_ORIGINS.find((o) =>
      o.productIds.includes(attarId)
    );
    if (firstMatch) {
      setSelectedOriginId(firstMatch.id);
    }
  };

  const activeOrigin: BotanicalOrigin =
    BOTANICAL_ORIGINS.find((o) => o.id === selectedOriginId) ??
    BOTANICAL_ORIGINS[0];

  const hoveredOrigin = hoveredOriginId
    ? BOTANICAL_ORIGINS.find((o) => o.id === hoveredOriginId) ?? null
    : null;

  const linkedProducts = useMemo(() => {
    return activeOrigin.productIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => p !== undefined);
  }, [activeOrigin]);

  const selectedAttar =
    selectedAttarId === 'all'
      ? null
      : PRODUCTS.find((p) => p.id === selectedAttarId) ?? null;

  return (
    <div
      id="botanical-origins"
      className="border-t border-[#DFD5C5] pt-16 space-y-6"
    >
      {/* Editorial Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="font-display text-lg italic text-[#87631F]">
            Botanical Origins Atlas
          </p>
          <h3 className="mt-1 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight text-[#181411] [text-wrap:balance]">
            Where Every Note Begins
          </h3>
          <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#4C433B]">
            Explore the heritage distillation belts and global botanical regions
            behind Rooh&apos;s non-alcoholic attars. Select an attar to trace its
            sourcing routes back to our blending atelier, or click any pin to
            inspect the harvest craft.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#5E5348] tabular-nums">
          <Compass className="h-4 w-4 text-[#87631F]" aria-hidden="true" />
          <span>
            {matchingOriginIds.size} of {BOTANICAL_ORIGINS.length} botanical
            origins traced
          </span>
        </div>
      </div>

      {/* Attar Sourcing Filter Bar */}
      <div
        role="group"
        aria-label="Trace ingredient origins by attar"
        className="flex flex-wrap items-center gap-1.5 border border-[#DFD5C5] bg-[#FAF7F2] p-2"
      >
        <button
          type="button"
          aria-pressed={selectedAttarId === 'all'}
          onClick={() => handleSelectAttarFilter('all')}
          className={`min-h-[34px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            selectedAttarId === 'all'
              ? 'bg-[#181411] text-[#F8F5F0]'
              : 'text-[#5E5348] hover:bg-[#EFE9DE] hover:text-[#181411]'
          }`}
        >
          All Origins ({BOTANICAL_ORIGINS.length})
        </button>

        {ATTAR_FILTER_OPTIONS.map((attar) => {
          const isSelected = selectedAttarId === attar.id;
          const shortName = attar.name.replace(/\s+Attar$/, '');
          return (
            <button
              key={attar.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleSelectAttarFilter(attar.id)}
              className={`min-h-[34px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-[#181411] text-[#D4B26A] font-semibold'
                  : 'text-[#4C433B] hover:bg-[#EFE9DE] hover:text-[#181411]'
              }`}
            >
              {shortName}
            </button>
          );
        })}
      </div>

      {/* Interactive D3 Map + Botanical Dossier Split */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* D3 World Cartography Canvas */}
        <div className="flex flex-col border border-[#2F2721] bg-[#14110F] text-[#F8F5F0] lg:col-span-8">
          {/* Map Top Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A231D] px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-[#D8CFC0]">
              <span className="font-semibold text-[#D4B26A]">
                {selectedAttar
                  ? `${selectedAttar.name} Sourcing Map`
                  : 'Global Botanical Trade Routes'}
              </span>
              {hoveredOrigin && hoveredOrigin.id !== activeOrigin.id && (
                <>
                  <span aria-hidden="true" className="text-[#6A5E52]">
                    ·
                  </span>
                  <span className="text-[#EAE3D5]">
                    {hoveredOrigin.ingredient} ({hoveredOrigin.country})
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleFocusSubcontinent}
                className="border border-[#3A3127] bg-[#1D1814] px-2.5 py-1 text-[0.7rem] font-medium text-[#D8CFC0] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer whitespace-nowrap"
              >
                Focus India
              </button>
              <button
                type="button"
                onClick={() => handleZoomBy(1.4)}
                aria-label="Zoom in map"
                className="flex h-7 w-7 items-center justify-center border border-[#3A3127] bg-[#1D1814] text-[#D8CFC0] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleZoomBy(1 / 1.4)}
                aria-label="Zoom out map"
                className="flex h-7 w-7 items-center justify-center border border-[#3A3127] bg-[#1D1814] text-[#D8CFC0] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {zoomScale > 1.02 && (
                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Reset map zoom"
                  className="flex h-7 w-7 items-center justify-center border border-[#3A3127] bg-[#1D1814] text-[#D4B26A] transition-colors hover:border-[#D4B26A] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* D3 Natural Earth SVG Viewport */}
          <div className="relative flex-1 overflow-hidden bg-[#14110F]">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              role="img"
              aria-label="Interactive world map showing the botanical ingredient origins of Rooh by Rashmi attars"
              className="block h-full w-full min-h-[280px] select-none cursor-grab active:cursor-grabbing"
            >
              <defs>
                <radialGradient id="rooh-map-glow" cx="62%" cy="46%" r="55%">
                  <stop offset="0%" stopColor="#D4B26A" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#14110F" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect
                width={MAP_WIDTH}
                height={MAP_HEIGHT}
                fill="url(#rooh-map-glow)"
              />

              <g ref={mapGroupRef}>
                {/* Subtle Latitude / Longitude Graticule */}
                <path
                  d={graticulePath}
                  fill="none"
                  stroke="#26201A"
                  strokeWidth={0.6 / Math.sqrt(zoomScale)}
                />

                {/* World Landmasses from world-atlas TopoJSON */}
                <g>
                  {worldFeatures.features.map((country, idx) => {
                    const idStr = String(country.id ?? idx);
                    const isSourcingCountry = highlightedCountryIds.has(idStr);
                    const dAttr = pathGenerator(country) || '';
                    return (
                      <path
                        key={idStr}
                        d={dAttr}
                        fill={isSourcingCountry ? '#3B2F21' : '#241E19'}
                        stroke={isSourcingCountry ? '#7A623B' : '#352D25'}
                        strokeWidth={(isSourcingCountry ? 0.85 : 0.55) / Math.sqrt(zoomScale)}
                        className="transition-colors duration-300"
                      />
                    );
                  })}
                </g>

                {/* Geodesic Trade Routes to Rooh Blending Atelier */}
                <g>
                  {originGeometry.map(({ origin, arcPath }) => {
                    const isMatching = matchingOriginIds.has(origin.id);
                    const isSelected = origin.id === activeOrigin.id;
                    const isHovered = origin.id === hoveredOriginId;
                    if (!arcPath) return null;

                    return (
                      <path
                        key={`arc-${origin.id}`}
                        d={arcPath}
                        fill="none"
                        stroke={
                          isSelected || isHovered
                            ? '#E7CFA0'
                            : isMatching
                              ? '#C49F55'
                              : '#574B3E'
                        }
                        strokeWidth={
                          (isSelected ? 2.1 : isHovered ? 1.7 : isMatching ? 1.15 : 0.7) /
                          Math.sqrt(zoomScale)
                        }
                        strokeOpacity={
                          isSelected
                            ? 0.95
                            : isHovered
                              ? 0.85
                              : isMatching
                                ? 0.52
                                : 0.14
                        }
                        strokeDasharray={isSelected ? undefined : '4 4'}
                        strokeLinecap="round"
                        className="transition-all duration-300"
                      />
                    );
                  })}
                </g>

                {/* Rooh Blending Atelier Destination Marker */}
                <g transform={`translate(${hubPoint[0]}, ${hubPoint[1]})`}>
                  <polygon
                    points="0,-7 6,0 0,7 -6,0"
                    fill="#14110F"
                    stroke="#E7CFA0"
                    strokeWidth={1.6 / Math.sqrt(zoomScale)}
                    transform={`scale(${1 / Math.sqrt(zoomScale)})`}
                  />
                  <circle
                    r={2.1 / Math.sqrt(zoomScale)}
                    fill="#E7CFA0"
                  />
                  <text
                    x={0}
                    y={-11 / Math.sqrt(zoomScale)}
                    textAnchor="middle"
                    fill="#E7CFA0"
                    fontSize={9 / Math.sqrt(zoomScale)}
                    fontWeight={600}
                    letterSpacing="0.08em"
                    className="pointer-events-none select-none"
                  >
                    ROOH ATELIER
                  </text>
                </g>

                {/* Interactive Botanical Origin Markers */}
                <g>
                  {originGeometry.map(({ origin, point }) => {
                    const isMatching = matchingOriginIds.has(origin.id);
                    const isSelected = origin.id === activeOrigin.id;
                    const isHovered = origin.id === hoveredOriginId;
                    const offset = LABEL_OFFSETS[origin.id] ?? {
                      dx: 0,
                      dy: -12,
                      anchor: 'middle' as const,
                    };
                    const invScale = 1 / Math.sqrt(zoomScale);
                    const showLabel =
                      isSelected || isHovered || (isMatching && selectedAttarId !== 'all');

                    return (
                      <g
                        key={origin.id}
                        transform={`translate(${point[0]}, ${point[1]})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${origin.ingredient} sourced from ${origin.region}, ${origin.country}`}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedOriginId(origin.id)}
                        onMouseEnter={() => setHoveredOriginId(origin.id)}
                        onMouseLeave={() => setHoveredOriginId(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedOriginId(origin.id);
                          }
                        }}
                        className="cursor-pointer outline-none"
                      >
                        {/* Generous invisible hit area for easy touch/click */}
                        <circle r={14 * invScale} fill="transparent" />

                        {/* Outer ring for selected or hovered pin */}
                        {(isSelected || isHovered) && (
                          <circle
                            r={(isSelected ? 11 : 8.5) * invScale}
                            fill="#D4B26A"
                            fillOpacity={isSelected ? 0.24 : 0.16}
                            stroke="#D4B26A"
                            strokeWidth={1 * invScale}
                          />
                        )}

                        {/* Core pin */}
                        <circle
                          r={(isSelected ? 5.2 : isMatching ? 4 : 3) * invScale}
                          fill={
                            isSelected
                              ? '#E7CFA0'
                              : isMatching
                                ? '#D4B26A'
                                : '#6D6154'
                          }
                          stroke="#14110F"
                          strokeWidth={1.4 * invScale}
                          opacity={isMatching || isSelected ? 1 : 0.45}
                        />

                        {/* Clean Map Label */}
                        {showLabel && (
                          <text
                            x={offset.dx * invScale}
                            y={offset.dy * invScale}
                            textAnchor={offset.anchor}
                            fill={isSelected ? '#F8F5F0' : '#E7CFA0'}
                            fontSize={(isSelected ? 10.5 : 9.5) * invScale}
                            fontWeight={isSelected ? 600 : 500}
                            paintOrder="stroke"
                            stroke="#14110F"
                            strokeWidth={3.2 * invScale}
                            strokeLinejoin="round"
                            className="pointer-events-none select-none"
                          >
                            {origin.ingredient}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              </g>
            </svg>
          </div>

          {/* Compact Map Legend Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A231D] px-4 py-2.5 text-[0.7rem] text-[#A89E8E]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full bg-[#D4B26A]"
                  aria-hidden="true"
                />
                <span>Botanical Origin</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rotate-45 border border-[#E7CFA0] bg-[#14110F]"
                  aria-hidden="true"
                />
                <span>Rooh Blending Atelier</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-5 border-t border-dashed border-[#D4B26A]"
                  aria-hidden="true"
                />
                <span>Geodesic Route</span>
              </span>
            </div>
            <span>Click any pin or drag to explore</span>
          </div>
        </div>

        {/* Right-Hand Botanical Origin Dossier */}
        <aside
          aria-live="polite"
          className="flex flex-col justify-between border border-[#DFD5C5] bg-[#FAF7F2] p-5 sm:p-6 lg:col-span-4"
        >
          <div>
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-semibold tracking-wider text-[#87631F]">
                {activeOrigin.family}
              </span>
              <span className="text-[#7A6F64]">{activeOrigin.country}</span>
            </div>

            <h4 className="mt-1.5 font-display text-2xl font-semibold leading-tight text-[#181411]">
              {activeOrigin.ingredient}
            </h4>
            <p className="mt-1 text-xs font-medium text-[#5E5348]">
              {activeOrigin.region}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#2E2722]">
              {activeOrigin.craftNote}
            </p>

            <dl className="mt-4 space-y-3 border-t border-[#E5DDD0] pt-4 text-xs">
              <div>
                <dt className="font-semibold text-[#87631F]">Aroma Profile</dt>
                <dd className="mt-1 leading-relaxed text-[#181411]">
                  <InteractiveNotesText text={activeOrigin.aromaProfile} />
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#87631F]">Harvest &amp; Cure</dt>
                <dd className="mt-0.5 text-[#4C433B]">
                  {activeOrigin.harvestSeason}
                </dd>
              </div>
            </dl>
          </div>

          {/* Featured Products Using This Origin */}
          <div className="mt-5 border-t border-[#E5DDD0] pt-4">
            <p className="text-xs font-semibold tracking-wider text-[#87631F]">
              Featured in Rooh Fragrances
            </p>

            <ul className="mt-2.5 space-y-2">
              {linkedProducts.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="group flex w-full items-center justify-between gap-3 border border-[#E5DDD0] bg-white p-2 text-left transition-colors hover:border-[#87631F] cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img decoding="async"
                        src={product.image}
                        alt={product.alt}
                        width={40}
                        height={40}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 shrink-0 object-cover bg-[#F1ECE3]"
                      />
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-[#181411] group-hover:text-[#87631F]">
                          {product.name}
                        </span>
                        <span className="block text-[0.7rem] text-[#6A5E52] tabular-nums">
                          {product.family} · {formatINR(product.price)}
                        </span>
                      </div>
                    </div>

                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#87631F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Quick-Select Origin Index Grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BOTANICAL_ORIGINS.map((origin, idx) => {
          const isSelected = origin.id === activeOrigin.id;
          const isMatching = matchingOriginIds.has(origin.id);
          return (
            <button
              key={origin.id}
              type="button"
              onClick={() => setSelectedOriginId(origin.id)}
              aria-pressed={isSelected}
              className={`border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#181411] bg-[#181411] text-[#F8F5F0]'
                  : isMatching
                    ? 'border-[#DFD5C5] bg-[#FAF7F2] text-[#181411] hover:border-[#87631F]'
                    : 'border-[#E5DDD0] bg-[#F1ECE3]/70 text-[#7A6F64] opacity-70 hover:opacity-100'
              }`}
            >
              <span
                className={`block text-[0.68rem] font-semibold tabular-nums ${
                  isSelected ? 'text-[#D4B26A]' : 'text-[#87631F]'
                }`}
              >
                0{idx + 1}. {origin.country}
              </span>
              <span className="mt-0.5 block truncate text-xs font-semibold">
                {origin.ingredient}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
