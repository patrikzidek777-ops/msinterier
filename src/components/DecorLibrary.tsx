import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import { kronospanDecors, eggerDecors, type Decor } from "../data/decors";

type Selected = { decor: Decor; brand: string; folder: string };

function DecorPreview({ selected, onClose }: { selected: Selected; onClose: () => void }) {
  const { decor, brand, folder } = selected;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      className="decor-preview-backdrop fixed inset-0 z-[3000] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${brand} ${decor.code} ${decor.name}`}
    >
      <div
        className="decor-preview-panel relative w-full max-w-[min(92vw,calc(78vh-40px))] sm:max-w-[min(88vw,calc(80vh-60px))] rounded-[24px] bg-[#150b06] border border-[#a67c52]/30 shadow-[0_40px_120px_rgba(0,0,0,0.8)] p-3 sm:p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Zavrieť náhľad"
          className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0d0704] border border-[#a67c52]/60 text-[#f5efe7] flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.6)] hover:bg-[#a67c52] hover:text-[#0d0704] transition-colors"
        >
          <X size={22} />
        </button>

        <div
          className="w-full aspect-square rounded-[16px] overflow-hidden border border-white/10 bg-cover bg-center"
          style={{ backgroundImage: `url(/decors/${folder}/${decor.code}.webp)` }}
        >
          <img
            src={`/decors-large/${folder}/${decor.code}.webp`}
            alt={`${brand} ${decor.code} ${decor.name}`}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex items-end justify-between gap-4 px-1 sm:px-2 pt-4 pb-1">
          <div className="min-w-0">
            <p className="text-[#a67c52] text-xs uppercase tracking-[0.2em] mb-1">{brand}</p>
            <p className="text-[#f5efe7] text-xl sm:text-3xl font-bold tracking-tight leading-tight">{decor.name}</p>
          </div>
          <p className="shrink-0 text-[#f5efe7] text-base sm:text-xl font-semibold tracking-wider border border-[#a67c52]/40 rounded-full px-4 py-1.5">
            {decor.code}
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}

function BrandRow({ brand, folder, decors, query, onOpen }: { brand: string; folder: string; decors: Decor[]; query: string; onOpen: (s: Selected) => void }) {
  const scroller = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return decors;
    return decors.filter((d) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q));
  }, [decors, query]);

  const scroll = (dir: number) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <div className="mb-16 last:mb-0">
      <div className="flex items-end justify-between gap-6 mb-6 border-b border-[#a67c52]/20 pb-4">
        <div className="flex items-baseline gap-4">
          <h3 className="text-3xl md:text-5xl font-bold tracking-tighter">{brand}</h3>
          <span className="text-[#a67c52] text-sm uppercase tracking-widest">{filtered.length} dekorov</span>
        </div>
        <div className="flex gap-3 shrink-0">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label={`${brand} – posunúť doľava`}
            className="w-11 h-11 rounded-full border border-[#a67c52]/40 flex items-center justify-center text-[#f5efe7] hover:bg-[#a67c52] hover:text-[#0d0704] transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label={`${brand} – posunúť doprava`}
            className="w-11 h-11 rounded-full border border-[#a67c52]/40 flex items-center justify-center text-[#f5efe7] hover:bg-[#a67c52] hover:text-[#0d0704] transition-colors"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-[#dcd0c5]/70 py-10">Žiadny dekor nezodpovedá hľadaniu.</p>
      ) : (
        <div
          ref={scroller}
          className="decor-scroller grid grid-rows-3 grid-flow-col auto-cols-[240px] md:auto-cols-[260px] gap-3 overflow-x-auto snap-x snap-mandatory pb-4"
        >
          {filtered.map((d) => (
            <button
              type="button"
              key={d.code}
              onClick={() => onOpen({ decor: d, brand, folder })}
              aria-label={`Zväčšiť ${brand} ${d.code} ${d.name}`}
              className="snap-start flex items-center gap-3 rounded-xl bg-white/[0.03] border border-[#a67c52]/10 p-2 pr-3 text-left cursor-zoom-in"
            >
              <img
                src={`/decors/${folder}/${d.code}.webp`}
                alt={`${brand} ${d.code} ${d.name}`}
                loading="lazy"
                width={56}
                height={56}
                className="w-14 h-14 rounded-md object-cover shrink-0 border border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.4)] bg-[#2a1a10]"
              />
              <div className="min-w-0">
                <p className="text-[#f5efe7] text-sm font-medium leading-tight truncate" title={d.name}>{d.name}</p>
                <p className="text-[#a67c52] text-xs tracking-wider mt-1">{d.code}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DecorLibrary() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Selected | null>(null);
  const closePreview = useCallback(() => setSelected(null), []);

  return (
    <section id="dekory" className="py-20 md:py-32 px-6 md:px-[7%] relative z-10 bg-[#1a0e08] reveal scroll-motion cinematic-section">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-14">
        <div>
          <h2 className="heading-slide text-4xl md:text-6xl lg:text-[82px] font-bold leading-[0.95] tracking-tighter mb-6">
            Kolekcia <span className="text-[#a67c52]">dekorov</span>
          </h2>
          <p className="text-[#dcd0c5] text-lg leading-relaxed max-w-2xl">
            Prezrite si dekory a materiály od výrobcov Kronospan a EGGER. Zobrazené farby sa môžu mierne líšiť od skutočnej vzorky.
          </p>
        </div>
        <label className="relative w-full lg:w-[340px] shrink-0">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a67c52]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Hľadať názov alebo kód…"
            className="w-full rounded-full bg-white/[0.04] border border-[#a67c52]/30 pl-11 pr-5 py-3 text-[#f5efe7] placeholder:text-[#dcd0c5]/50 focus:outline-none focus:border-[#a67c52]"
          />
        </label>
      </div>

      <BrandRow brand="Kronospan" folder="kronospan" decors={kronospanDecors} query={query} onOpen={setSelected} />
      <BrandRow brand="EGGER" folder="egger" decors={eggerDecors} query={query} onOpen={setSelected} />

      {selected && <DecorPreview selected={selected} onClose={closePreview} />}
    </section>
  );
}
