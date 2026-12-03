import React, { useEffect, useState } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { db } from "../lib/firebase";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Image as ImageIcon,
  Shield,
  X,
} from "lucide-react";

interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption?: string;
  imageUrl: string;
  order?: number;
  createdAt?: any;
}

function SafeGalleryImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#0b0b11] text-zinc-500 p-6 ${className}`}
      >
        <Shield className="w-7 h-7 text-amber-500/50 mb-2" />
        <span className="text-xs text-zinc-400 text-center">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function PublicGallery() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("Todas");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const q = query(collection(db, "gallery"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as GalleryItem[];
        loaded.sort((a, b) => {
          const orderDiff = (a.order ?? 9999) - (b.order ?? 9999);
          if (orderDiff !== 0) return orderDiff;
          const timeA = a.createdAt?.seconds || a.createdAt?._seconds || 0;
          const timeB = b.createdAt?.seconds || b.createdAt?._seconds || 0;
          return timeB - timeA;
        });
        setItems(loaded);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const categories = [
    "Todas",
    ...Array.from(new Set(items.map((item) => item.category).filter(Boolean))),
  ];

  const filteredItems =
    activeCategory === "Todas"
      ? items
      : items.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, filteredItems.length]);

  const currentLightboxItem =
    lightboxIndex !== null && filteredItems[lightboxIndex]
      ? filteredItems[lightboxIndex]
      : null;

  return (
    <section id="galeria" className="py-24 px-6 border-b border-white/[0.07]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-400 mb-3">
              Galería visual · Capturas reales del sistema
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-white [text-wrap:balance]">
              Así luce Onyx CMS v4.1.2 por dentro
            </h2>
          </div>

          {categories.length > 2 && (
            <div
              role="tablist"
              aria-label="Filtrar galería por módulo"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0b0b10] border border-white/[0.08] self-start lg:self-auto"
            >
              {categories.map((cat) => {
                const active = cat === activeCategory;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveCategory(cat);
                      setLightboxIndex(null);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-white text-zinc-950 font-semibold"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl onyx-surface overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-white/[0.03]" />
                <div className="p-5 space-y-2">
                  <div className="h-3 w-20 bg-white/[0.06] rounded" />
                  <div className="h-4 w-44 bg-white/[0.08] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl onyx-surface p-10 text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 mb-4">
              <ImageIcon className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              Galería de capturas lista para publicar
            </h3>
            <p className="mt-2 text-sm text-zinc-400 max-w-lg leading-relaxed">
              Las capturas de pantalla subidas desde el Panel Administrador aparecerán
              automáticamente aquí para que tus clientes puedan inspeccionarlas a pantalla
              completa.
            </p>
            <a
              href="#inicio"
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-zinc-100 border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] transition-colors"
            >
              Probar vista interactiva arriba
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`group text-left rounded-2xl onyx-surface overflow-hidden flex flex-col transition-colors hover:border-amber-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  idx === 0 && filteredItems.length >= 4 ? "md:col-span-2" : ""
                }`}
              >
                <div className="aspect-video w-full bg-[#07070b] overflow-hidden relative">
                  <SafeGalleryImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-4">
                    <span className="w-9 h-9 rounded-lg bg-black/75 border border-white/15 text-white inline-flex items-center justify-center">
                      <Expand className="w-4 h-4" />
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span className="text-amber-400 font-medium">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-zinc-500">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {currentLightboxItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentLightboxItem.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-6xl w-full flex flex-col gap-4"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span className="text-amber-400 font-medium">
                    {currentLightboxItem.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-zinc-400">
                    {lightboxIndex + 1} / {filteredItems.length}
                  </span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {currentLightboxItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Cerrar vista ampliada"
                className="w-11 h-11 rounded-xl border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.14] inline-flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Stage */}
            <div className="relative rounded-2xl border border-white/10 bg-[#050507] flex items-center justify-center overflow-hidden min-h-[280px] max-h-[76vh]">
              <SafeGalleryImage
                src={currentLightboxItem.imageUrl}
                alt={currentLightboxItem.title}
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    aria-label="Imagen anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-black/75 border border-white/15 text-white hover:bg-amber-500 hover:text-zinc-950 inline-flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredItems.length)
                    }
                    aria-label="Siguiente imagen"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-black/75 border border-white/15 text-white hover:bg-amber-500 hover:text-zinc-950 inline-flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {currentLightboxItem.caption && (
              <p className="text-sm text-zinc-300 text-center max-w-2xl mx-auto">
                {currentLightboxItem.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
