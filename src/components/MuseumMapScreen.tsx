import { useMemo, useState } from 'react';
import { motion, type PanInfo } from 'motion/react';
import {
  Accessibility,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Headphones,
  Layers,
  MapPin,
} from 'lucide-react';
import { MUSEUM_LIST, type MapZone } from '../data/museums';
import { useBooking } from '../context/BookingContext';

export function MuseumMapScreen() {
  const { selectedMuseum, selectMuseum, navigateTo } = useBooking();
  const [activeFloor, setActiveFloor] = useState<1 | 2>(1);
  const [isSheetExpanded, setIsSheetExpanded] = useState(false);

  const floorZones = useMemo(
    () => selectedMuseum.mapZones.filter((z) => z.floor === activeFloor),
    [selectedMuseum.mapZones, activeFloor]
  );

  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    selectedMuseum.mapZones[0]?.id ?? ''
  );

  const activeZone: MapZone = useMemo(() => {
    const inMuseum = selectedMuseum.mapZones.find((z) => z.id === selectedZoneId);
    if (inMuseum && inMuseum.floor === activeFloor) return inMuseum;
    return floorZones[0] ?? selectedMuseum.mapZones[0];
  }, [selectedMuseum.mapZones, selectedZoneId, activeFloor, floorZones]);

  const handleFloorChange = (floor: 1 | 2) => {
    setActiveFloor(floor);
    const firstOnFloor = selectedMuseum.mapZones.find((z) => z.floor === floor);
    if (firstOnFloor) {
      setSelectedZoneId(firstOnFloor.id);
    }
  };

  const handlePinClick = (zone: MapZone) => {
    setSelectedZoneId(zone.id);
    setIsSheetExpanded(true);
  };

  const handleSheetDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y < -35 || info.velocity.y < -250) {
      setIsSheetExpanded(true);
    } else if (info.offset.y > 35 || info.velocity.y > 250) {
      setIsSheetExpanded(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      {/* Top Control Bar: Museum Switcher & Floor Toggle */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9A3412]">
            Peta Denah &amp; Panduan Galeri
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            {selectedMuseum.name}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Museum Switcher */}
          <div
            role="tablist"
            aria-label="Pilih Museum pada Peta"
            className="inline-flex rounded-xl border border-[#E5DDD0] bg-[#F2EDE4]/70 p-1"
          >
            {MUSEUM_LIST.map((m) => {
              const active = m.id === selectedMuseum.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    selectMuseum(m.id, 'museum-map');
                    setActiveFloor(1);
                    setSelectedZoneId(m.mapZones[0]?.id ?? '');
                  }}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>

          {/* Floor Switcher */}
          <div
            role="group"
            aria-label="Pilih Lantai"
            className="inline-flex items-center gap-1 rounded-xl border border-[#E5DDD0] bg-white p-1"
          >
            <Layers className="ml-2 h-3.5 w-3.5 text-[#57534E]" aria-hidden="true" />
            {([1, 2] as const).map((floor) => (
              <button
                key={floor}
                type="button"
                onClick={() => handleFloorChange(floor)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeFloor === floor
                    ? 'bg-[#1C1917] text-white'
                    : 'text-[#57534E] hover:bg-[#F2EDE4]'
                }`}
              >
                Lantai {floor}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Map Stage + Draggable/Expandable Bottom Sheet */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#F2EDE4]">
        {/* Architectural SVG Floorplan */}
        <div
          data-testid="museum-map-canvas"
          className="relative h-[320px] w-full select-none bg-[#F7F4EE] sm:h-[460px]"
        >
          <svg
            viewBox="0 0 800 500"
            preserveAspectRatio="xMidYMid meet"
            className="h-full w-full"
            aria-label={`Denah interaktif ${selectedMuseum.name} Lantai ${activeFloor}`}
          >
            <defs>
              <pattern
                id="arch-grid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#E0D7C8"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>

            <rect width="800" height="500" fill="#F7F4EE" />
            <rect width="800" height="500" fill="url(#arch-grid)" />

            {/* Outer Building Footprint */}
            <rect
              x="70"
              y="48"
              width="660"
              height="375"
              rx="18"
              fill="#FFFFFF"
              stroke="#C8BFA8"
              strokeWidth="2.5"
            />

            {/* Interior Wings / Galleries */}
            {activeFloor === 1 ? (
              <>
                <rect
                  x="95"
                  y="74"
                  width="245"
                  height="185"
                  rx="10"
                  fill="#FBF9F5"
                  stroke="#DDD4C3"
                  strokeWidth="1.5"
                />
                <rect
                  x="360"
                  y="74"
                  width="345"
                  height="185"
                  rx="10"
                  fill="#FBF9F5"
                  stroke="#DDD4C3"
                  strokeWidth="1.5"
                />
                <rect
                  x="150"
                  y="278"
                  width="500"
                  height="112"
                  rx="12"
                  fill="#F2EDE4"
                  stroke="#D6CEBE"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                <text
                  x="400"
                  y="412"
                  textAnchor="middle"
                  fill="#78716C"
                  fontSize="11"
                  fontWeight="600"
                >
                  PINTU MASUK UTAMA &amp; LOKET QR
                </text>
              </>
            ) : (
              <>
                <rect
                  x="110"
                  y="82"
                  width="280"
                  height="255"
                  rx="10"
                  fill="#FBF9F5"
                  stroke="#DDD4C3"
                  strokeWidth="1.5"
                />
                <rect
                  x="415"
                  y="82"
                  width="275"
                  height="255"
                  rx="10"
                  fill="#FBF9F5"
                  stroke="#DDD4C3"
                  strokeWidth="1.5"
                />
                <text
                  x="400"
                  y="386"
                  textAnchor="middle"
                  fill="#78716C"
                  fontSize="11"
                  fontWeight="600"
                >
                  MEZZANINE &amp; TANGGA KURATORIAL
                </text>
              </>
            )}

            {/* Compass Indicator */}
            <g transform="translate(745, 78)">
              <circle r="18" fill="#FFFFFF" stroke="#D6CEBE" strokeWidth="1.2" />
              <text
                y="4"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#9A3412"
              >
                U
              </text>
            </g>
          </svg>

          {/* Interactive Map Zone Pins */}
          {floorZones.map((zone) => {
            const isSelected = activeZone?.id === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => handlePinClick(zone)}
                aria-label={`Pilih zona ${zone.name} (${zone.code})`}
                aria-pressed={isSelected}
                style={{
                  left: `${zone.xPercent}%`,
                  top: `${zone.yPercent}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex min-h-[40px] max-w-[175px] sm:max-w-none items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] sm:min-h-[44px] sm:gap-2 sm:px-3.5 sm:text-xs font-semibold shadow-sm transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] ${
                  isSelected
                    ? 'z-20 scale-105 border-[#9A3412] bg-[#9A3412] text-white'
                    : 'z-10 border-[#D6CEBE] bg-white text-[#1C1917] hover:scale-105 hover:border-[#9A3412]'
                }`}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate sm:whitespace-nowrap">{zone.name}</span>
              </button>
            );
          })}
        </div>

        {/* Draggable & Expandable Bottom Sheet */}
        <motion.section
          aria-label="Detail Zona Museum"
          data-testid="map-bottom-sheet"
          data-expanded={isSheetExpanded ? 'true' : 'false'}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.14}
          onDragEnd={handleSheetDragEnd}
          initial={false}
          animate={{
            y: 0,
          }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="relative z-20 -mt-12 rounded-t-3xl border-t border-[#D6CEBE] bg-white/95 backdrop-blur-md shadow-[0_-8px_28px_rgba(28,25,23,0.08)]"
        >
          {/* Drag Handle & Accessible Expand/Collapse Trigger */}
          <div className="flex flex-col items-center px-4 pt-2.5 pb-2">
            <div
              aria-hidden="true"
              className="mb-1.5 h-1.5 w-11 rounded-full bg-[#D6CEBE]"
            />
            <button
              type="button"
              onClick={() => setIsSheetExpanded((prev) => !prev)}
              aria-expanded={isSheetExpanded}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold text-[#57534E] transition-colors hover:bg-[#F2EDE4] hover:text-[#1C1917]"
            >
              {isSheetExpanded ? (
                <>
                  <span>Ringkas Detail Zona</span>
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>Tarik atau Ketuk untuk Detail Lengkap</span>
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          {activeZone ? (
            <div className="px-5 pb-5 sm:px-6 sm:pb-6">
              {/* Always visible peek header */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-mono-tabular font-semibold text-[#9A3412]">
                      {activeZone.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Lantai {activeZone.floor}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeZone.category}</span>
                  </div>
                  <h3 className="font-display mt-0.5 text-xl font-semibold text-[#1C1917]">
                    {activeZone.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => navigateTo('ticket-selection', 1)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#9A3412] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7C2D12] whitespace-nowrap shrink-0"
                >
                  <span>Pesan Tiket {selectedMuseum.name}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Smoothly expandable details body */}
              <motion.div
                initial={false}
                animate={{
                  height: isSheetExpanded ? 'auto' : 0,
                  opacity: isSheetExpanded ? 1 : 0,
                }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="mt-4 grid gap-5 border-t border-[#E5DDD0] pt-4 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <p className="text-sm leading-relaxed text-[#57534E]">
                      {activeZone.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#57534E]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#9A3412]" aria-hidden="true" />
                        Estimasi {activeZone.durationMinutes} menit
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Headphones className="h-3.5 w-3.5 text-[#9A3412]" aria-hidden="true" />
                        {activeZone.audioGuideTrack}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Accessibility className="h-3.5 w-3.5 text-[#14532D]" aria-hidden="true" />
                        {activeZone.wheelchairAccessible
                          ? 'Akses Kursi Roda Tersedia'
                          : 'Akses Tangga Mezzanine'}
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                      Koleksi Unggulan Zona Ini
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-[#1C1917]">
                      {activeZone.highlights.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#9A3412]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            </div>
          ) : null}
        </motion.section>
      </div>
    </div>
  );
}
