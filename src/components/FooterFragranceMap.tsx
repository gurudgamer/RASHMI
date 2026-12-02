import { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3';
import { feature } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { ArrowUpRight, Check, MapPin, Plus } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/catalog';

interface RegionProductLink {
  productId: string;
  sourcedNote: string;
}

interface FragranceRegion {
  id: 'india' | 'middle-east' | 'europe' | 'indian-ocean' | 'americas';
  name: string;
  shortLabel: string;
  coordinates: [number, number]; // [lon, lat]
  isoNumericCodes: string[];
  summary: string;
  signatureBotanicals: string;
  products: RegionProductLink[];
}

const FRAGRANCE_REGIONS: FragranceRegion[] = [
  {
    id: 'india',
    name: 'India & South Asia',
    shortLabel: 'India',
    coordinates: [79.0, 21.5],
    isoNumericCodes: ['356', '144', '050', '524'],
    summary:
      'The heart of traditional attar distillation—spanning Assam agarwood forests, Pushkar rose plains, Kannauj florals, Mysuru sandalwood, and Ceylon spice.',
    signatureBotanicals:
      'Agarwood (Oud), Damask Rose, Rajnigandha, Sandalwood, Vetiver, Cardamom, Ceylon Cinnamon',
    products: [
      { productId: 'rose-oudh', sourcedNote: 'Assam Oud & Pushkar Rose' },
      { productId: 'white-oudh', sourcedNote: 'Assam Agarwood (Oud)' },
      { productId: 'rajnigandha', sourcedNote: 'Kannauj Evening Tuberose' },
      { productId: 'qahwa', sourcedNote: 'Malabar Cardamom & Ceylon Cinnamon' },
      { productId: 'atlantic', sourcedNote: 'Mysuru Sandalwood & Vetiver' },
      { productId: 'rose-water', sourcedNote: 'Steam-Distilled Indian Rose' },
    ],
  },
  {
    id: 'middle-east',
    name: 'Middle East',
    shortLabel: 'Middle East',
    coordinates: [46.5, 22.0],
    isoNumericCodes: [
      '887',
      '512',
      '682',
      '784',
      '364',
      '400',
      '414',
      '634',
      '368',
      '760',
      '422',
      '048',
    ],
    summary:
      'Inspired by the ancient Arabian incense and spice corridors celebrated for roasted heirloom qahwa, glowing golden amber, and velvet evening musks.',
    signatureBotanicals: 'Roasted Qahwa Coffee, Golden Amber Accord, Warm Resin & Musk',
    products: [
      { productId: 'qahwa', sourcedNote: 'Arabian Roasted Qahwa Coffee' },
      { productId: 'musk-veil', sourcedNote: 'Golden Amber & Skin Musk' },
      { productId: 'paradoxe', sourcedNote: 'Warm Golden Amber Base' },
      { productId: 'rose-oudh', sourcedNote: 'Smoky Resinous Bakhoor Accord' },
    ],
  },
  {
    id: 'europe',
    name: 'Europe',
    shortLabel: 'Europe',
    coordinates: [12.5, 43.0],
    isoNumericCodes: [
      '380',
      '250',
      '724',
      '300',
      '100',
      '620',
      '276',
      '826',
      '756',
      '040',
      '528',
      '056',
    ],
    summary:
      'Sunlit Calabrian citrus groves and Mediterranean aromatic hillsides providing crisp cold-pressed bergamot, bitter-orange neroli, lavender, and rosemary.',
    signatureBotanicals: 'Calabrian Bergamot, Lemon Zest, Neroli, Lavender, Rosemary',
    products: [
      { productId: 'atlantic', sourcedNote: 'Calabrian Bergamot & Lemon' },
      { productId: 'paradoxe', sourcedNote: 'Mediterranean Neroli & Orange Blossom' },
      { productId: 'lavender-oil', sourcedNote: 'Distilled Highland Lavender' },
      { productId: 'rosemary-spray', sourcedNote: 'Fresh Botanical Rosemary' },
    ],
  },
  {
    id: 'indian-ocean',
    name: 'Indian Ocean & Africa',
    shortLabel: 'Africa & Islands',
    coordinates: [44.0, -10.5],
    isoNumericCodes: ['450', '818', '504', '706', '404', '834', '710', '231'],
    summary:
      'Island orchid plantations of Madagascar and North African floral valleys yielding sun-cured Bourbon vanilla pods and luminous jasmine.',
    signatureBotanicals: 'Madagascar Bourbon Vanilla, Sun-Cured Jasmine & Sweet Resin',
    products: [
      { productId: 'paradoxe', sourcedNote: 'Bourbon Vanilla & Jasmine Petals' },
      { productId: 'qahwa', sourcedNote: 'Creamy Madagascar Vanilla' },
      { productId: 'musk-veil', sourcedNote: 'Soft White Floral Infusion' },
    ],
  },
  {
    id: 'americas',
    name: 'The Americas',
    shortLabel: 'Americas',
    coordinates: [-77.0, 23.0],
    isoNumericCodes: ['840', '862', '076', '170', '192', '484', '124', '604'],
    summary:
      'Air-cured golden botanical tobacco leaf, warm Virginia cedarwood traditions, and South American tonka beans prized for balsamic evening richness.',
    signatureBotanicals: 'Cured Botanical Tobacco Leaf, Orinoco Tonka Bean, Cedarwood',
    products: [
      { productId: 'tobacco-musk', sourcedNote: 'Air-Cured Aromatic Tobacco Leaf' },
      { productId: 'qahwa', sourcedNote: 'Warm Orinoco Tonka Bean' },
      { productId: 'atlantic', sourcedNote: 'Dry Cedarwood Finish' },
      { productId: 'car-perfume', sourcedNote: 'Smooth Warm Wood Undertones' },
    ],
  },
];

const SVG_WIDTH = 760;
const SVG_HEIGHT = 330;

interface FooterFragranceMapProps {
  onOpenProduct: (product: Product) => void;
  onAddToOrder: (product: Product) => void;
}

export function FooterFragranceMap({
  onOpenProduct,
  onAddToOrder,
}: FooterFragranceMapProps) {
  const [selectedRegionId, setSelectedRegionId] =
    useState<FragranceRegion['id']>('india');
  const [hoveredRegionId, setHoveredRegionId] = useState<
    FragranceRegion['id'] | null
  >(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const countryToRegionMap = useMemo(() => {
    const map = new Map<string, FragranceRegion['id']>();
    for (const region of FRAGRANCE_REGIONS) {
      for (const code of region.isoNumericCodes) {
        map.set(code, region.id);
      }
    }
    return map;
  }, []);

  const { worldFeatures, pathGenerator, regionPoints } = useMemo(() => {
    const topology = countriesAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const rawGeo = feature(
      topology,
      topology.objects.countries
    ) as unknown as FeatureCollection<Geometry>;

    const filteredGeo: FeatureCollection<Geometry> = {
      ...rawGeo,
      features: rawGeo.features.filter((f) => String(f.id) !== '010'),
    };

    const projection = geoNaturalEarth1()
      .fitExtent(
        [
          [12, 14],
          [SVG_WIDTH - 12, SVG_HEIGHT - 12],
        ],
        filteredGeo
      );

    const pathGen = geoPath(projection);
    const points = FRAGRANCE_REGIONS.map((region) => ({
      region,
      point: projection(region.coordinates) || [0, 0],
    }));

    return {
      worldFeatures: filteredGeo,
      pathGenerator: pathGen,
      regionPoints: points,
    };
  }, []);

  const activeRegion =
    FRAGRANCE_REGIONS.find((r) => r.id === selectedRegionId) ??
    FRAGRANCE_REGIONS[0];

  const resolvedProducts = useMemo(() => {
    return activeRegion.products
      .map((entry) => {
        const product = PRODUCTS.find((p) => p.id === entry.productId);
        return product ? { product, sourcedNote: entry.sourcedNote } : null;
      })
      .filter(
        (item): item is { product: Product; sourcedNote: string } =>
          item !== null
      );
  }, [activeRegion]);

  const handleQuickAdd = (product: Product) => {
    onAddToOrder(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((curr) => (curr === product.id ? null : curr));
    }, 1000);
  };

  return (
    <div
      id="fragrance-map"
      className="border-b border-[#2A231D] pb-12 mb-12"
      aria-labelledby="footer-fragrance-map-heading"
    >
      {/* Top Bar: Heading + Clickable Region Selector Buttons */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <p className="font-display text-base italic text-[#D4B26A]">
            Global Ingredient Directory
          </p>
          <h2
            id="footer-fragrance-map-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#F7F2E8]"
          >
            Interactive Fragrance Map
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#A89E8E]">
            Click any region on the map or below to discover which Rooh attars
            and botanicals feature ingredients sourced from that part of the
            world.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter Rooh fragrances by sourcing region"
          className="flex flex-wrap items-center gap-1.5"
        >
          {FRAGRANCE_REGIONS.map((region) => {
            const isSelected = region.id === selectedRegionId;
            return (
              <button
                key={region.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedRegionId(region.id)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  isSelected
                    ? 'border-[#D4B26A] bg-[#D4B26A] text-[#14110F]'
                    : 'border-[#2E2720] bg-[#1B1714] text-[#C9BFA9] hover:border-[#6A5A45] hover:text-[#F7F2E8]'
                }`}
              >
                <span>{region.shortLabel}</span>
                <span
                  className={
                    isSelected ? 'text-[#14110F]/75' : 'text-[#8D8273]'
                  }
                >
                  ({region.products.length})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Map + Matching Products Split */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Interactive Clickable Regional World Map */}
        <div className="flex flex-col justify-between border border-[#2A231D] bg-[#191512] p-3 sm:p-4 lg:col-span-7">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            role="img"
            aria-label="Clickable world map of Rooh by Rashmi sourcing regions"
            className="block h-auto w-full select-none"
          >
            {/* Interactive Regional Landmasses */}
            <g>
              {worldFeatures.features.map((country, idx) => {
                const iso = String(country.id ?? idx);
                const regionId = countryToRegionMap.get(iso);
                const isSelectedRegion = regionId === selectedRegionId;
                const isHoveredRegion =
                  regionId !== undefined && regionId === hoveredRegionId;
                const dAttr = pathGenerator(country) || '';

                return (
                  <path
                    key={`${iso}-${idx}`}
                    d={dAttr}
                    fill={
                      isSelectedRegion
                        ? '#9E7D3E'
                        : isHoveredRegion
                          ? '#5D4A2A'
                          : regionId
                            ? '#332A21'
                            : '#211C17'
                    }
                    stroke={
                      isSelectedRegion
                        ? '#E7CFA0'
                        : isHoveredRegion
                          ? '#C49F55'
                          : '#2E2720'
                    }
                    strokeWidth={isSelectedRegion ? 0.9 : 0.5}
                    onClick={
                      regionId ? () => setSelectedRegionId(regionId) : undefined
                    }
                    onMouseEnter={
                      regionId ? () => setHoveredRegionId(regionId) : undefined
                    }
                    onMouseLeave={
                      regionId ? () => setHoveredRegionId(null) : undefined
                    }
                    className={`transition-colors duration-200 ${
                      regionId ? 'cursor-pointer' : ''
                    }`}
                  />
                );
              })}
            </g>

            {/* Clickable Region Hotspots & Labels */}
            <g>
              {regionPoints.map(({ region, point }) => {
                const isSelected = region.id === selectedRegionId;
                const isHovered = region.id === hoveredRegionId;

                return (
                  <g
                    key={region.id}
                    transform={`translate(${point[0]}, ${point[1]})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Explore Rooh fragrances sourced from ${region.name}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedRegionId(region.id)}
                    onMouseEnter={() => setHoveredRegionId(region.id)}
                    onMouseLeave={() => setHoveredRegionId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedRegionId(region.id);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <circle r={18} fill="transparent" />
                    {(isSelected || isHovered) && (
                      <circle
                        r={isSelected ? 11 : 9}
                        fill="#D4B26A"
                        fillOpacity={isSelected ? 0.28 : 0.16}
                        stroke="#E7CFA0"
                        strokeWidth={1}
                      />
                    )}
                    <circle
                      r={isSelected ? 4.8 : 3.6}
                      fill={isSelected ? '#F7F2E8' : '#D4B26A'}
                      stroke="#14110F"
                      strokeWidth={1.3}
                    />
                    <text
                      y={-10}
                      textAnchor="middle"
                      fill={isSelected ? '#F7F2E8' : '#D8CFC0'}
                      fontSize={isSelected ? 10.5 : 9.2}
                      fontWeight={isSelected ? 600 : 500}
                      paintOrder="stroke"
                      stroke="#14110F"
                      strokeWidth={3.2}
                      strokeLinejoin="round"
                      className="pointer-events-none select-none"
                    >
                      {region.shortLabel}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#2A231D] pt-2.5 text-[0.7rem] text-[#8D8476]">
            <span>Highlighted territories are clickable</span>
            <span className="text-[#C9BFA9]">
              Active:{' '}
              <strong className="font-semibold text-[#D4B26A]">
                {activeRegion.name}
              </strong>
            </span>
          </div>
        </div>

        {/* Regional Ingredient & Product List */}
        <div
          aria-live="polite"
          className="flex flex-col justify-between border border-[#2A231D] bg-[#191512] p-4 sm:p-5 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4B26A]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{activeRegion.name}</span>
              </div>
              <span className="text-[0.7rem] text-[#8D8476] tabular-nums">
                {resolvedProducts.length} fragrances
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#C9BFA9]">
              {activeRegion.summary}
            </p>

            <p className="mt-2.5 border-y border-[#2A231D] py-2 text-[0.72rem] leading-relaxed text-[#A89E8E]">
              <span className="font-semibold text-[#EAE3D5]">
                Key Botanicals:{' '}
              </span>
              {activeRegion.signatureBotanicals}
            </p>
          </div>

          <ul className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {resolvedProducts.map(({ product, sourcedNote }) => {
              const isAdded = addedId === product.id;
              return (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-2.5 border border-[#2A231D] bg-[#14110F] p-2 transition-colors hover:border-[#6A5A45]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="group flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                  >
                    <img decoding="async"
                      src={product.image}
                      alt={product.alt}
                      width={38}
                      height={38}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 shrink-0 object-cover bg-[#1D1814]"
                    />
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-[#F7F2E8] group-hover:text-[#D4B26A] transition-colors">
                        {product.name}
                      </span>
                      <span className="block truncate text-[0.68rem] text-[#A89E8E]">
                        {sourcedNote} ·{' '}
                        <span className="tabular-nums text-[#D8CFC0]">
                          {formatINR(product.price)}
                        </span>
                      </span>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(product)}
                      aria-label={`Add ${product.name} to order`}
                      className="flex h-7 w-7 items-center justify-center border border-[#342C24] bg-[#1B1714] text-[#D4B26A] transition-colors hover:border-[#D4B26A] hover:bg-[#D4B26A] hover:text-[#14110F] cursor-pointer"
                    >
                      {isAdded ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      aria-label={`View details for ${product.name}`}
                      className="flex h-7 w-7 items-center justify-center border border-[#342C24] bg-[#1B1714] text-[#C9BFA9] transition-colors hover:border-[#D4B26A] hover:text-[#D4B26A] cursor-pointer"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
