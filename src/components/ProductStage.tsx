import React, { useState } from "react";
import {
  Check,
  Crown,
  Dices,
  Globe,
  Layers,
  Lock,
  Monitor,
  Play,
  RotateCw,
  Shield,
  ShoppingBag,
  Smartphone,
  Tablet,
  TrendingUp,
} from "lucide-react";

type StageTab = "portal" | "minigames" | "multiplatform" | "market" | "admin";
type PaletteKey =
  | "obsidian"
  | "carbon"
  | "alabaster"
  | "crimson"
  | "emerald"
  | "night";
type ShapeKey = "modern" | "bevel" | "hybrid" | "square";

const PALETTES: Record<
  PaletteKey,
  {
    name: string;
    swatch: string;
    isLight?: boolean;
    surfaceBg: string;
    cardBg: string;
    textMain: string;
    textMuted: string;
    accentText: string;
    accentBorder: string;
    bannerGrad: string;
  }
> = {
  obsidian: {
    name: "Obsidiana & Oro",
    swatch: "bg-amber-500",
    surfaceBg: "bg-[#0b0b11]",
    cardBg: "bg-[#111119]",
    textMain: "text-white",
    textMuted: "text-zinc-400",
    accentText: "text-amber-400",
    accentBorder: "border-amber-500/40",
    bannerGrad: "from-amber-500/20 via-amber-500/5 to-transparent",
  },
  carbon: {
    name: "Carbono & Titanio",
    swatch: "bg-zinc-300",
    surfaceBg: "bg-[#0e0f12]",
    cardBg: "bg-[#15171c]",
    textMain: "text-white",
    textMuted: "text-zinc-400",
    accentText: "text-zinc-200",
    accentBorder: "border-zinc-400/35",
    bannerGrad: "from-zinc-400/15 via-zinc-500/5 to-transparent",
  },
  alabaster: {
    name: "Alabastro & Ónix",
    swatch: "bg-stone-100 border border-zinc-400",
    isLight: true,
    surfaceBg: "bg-stone-100",
    cardBg: "bg-white",
    textMain: "text-zinc-950",
    textMuted: "text-zinc-600",
    accentText: "text-amber-700",
    accentBorder: "border-amber-600/35",
    bannerGrad: "from-amber-500/15 via-stone-200/60 to-transparent",
  },
  crimson: {
    name: "Carmesí & Oro",
    swatch: "bg-rose-500",
    surfaceBg: "bg-[#110a0d]",
    cardBg: "bg-[#190f13]",
    textMain: "text-white",
    textMuted: "text-zinc-400",
    accentText: "text-rose-400",
    accentBorder: "border-rose-500/40",
    bannerGrad: "from-rose-500/20 via-amber-500/5 to-transparent",
  },
  emerald: {
    name: "Ébano & Esmeralda",
    swatch: "bg-emerald-500",
    surfaceBg: "bg-[#08100d]",
    cardBg: "bg-[#0d1713]",
    textMain: "text-white",
    textMuted: "text-zinc-400",
    accentText: "text-emerald-400",
    accentBorder: "border-emerald-500/40",
    bannerGrad: "from-emerald-500/20 via-emerald-500/5 to-transparent",
  },
  night: {
    name: "Clásico Noche",
    swatch: "bg-sky-500",
    surfaceBg: "bg-[#090d16]",
    cardBg: "bg-[#0f1624]",
    textMain: "text-white",
    textMuted: "text-slate-400",
    accentText: "text-sky-400",
    accentBorder: "border-sky-500/40",
    bannerGrad: "from-sky-500/20 via-sky-500/5 to-transparent",
  },
};

const SHAPES: Record<ShapeKey, { label: string; radiusClass: string }> = {
  modern: { label: "Redondeado", radiusClass: "rounded-xl" },
  bevel: { label: "Biselado 45°", radiusClass: "rounded-sm" },
  hybrid: { label: "Híbrido", radiusClass: "rounded-lg" },
  square: { label: "Cuadrado", radiusClass: "rounded-none" },
};

const STAGE_TABS: {
  id: StageTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "portal", label: "Portal y Estudio PRO", icon: Layers },
  { id: "minigames", label: "5 Minijuegos", icon: Dices },
  { id: "multiplatform", label: "Multiplataforma /ios", icon: Smartphone },
  { id: "market", label: "WebShop, P2P y Pagos", icon: ShoppingBag },
  { id: "admin", label: "Panel /admin Completo", icon: Shield },
];

const DEFAULT_MINES_REVEALED = [2, 6, 7, 13];

export default function ProductStage() {
  const [activeTab, setActiveTab] = useState<StageTab>("portal");
  const [palette, setPalette] = useState<PaletteKey>("obsidian");
  const [shape, setShape] = useState<ShapeKey>("modern");
  const [headerStyle, setHeaderStyle] = useState<
    "Barra Horizontal AAA" | "Emblema Central Épico" | "Doble Franja" | "Clásico"
  >("Barra Horizontal AAA");

  const [wheelAngle, setWheelAngle] = useState(24);
  const [wheelPrize, setWheelPrize] = useState("Jackpot · 500 WCoin");
  const [revealedCells, setRevealedCells] = useState<number[]>(DEFAULT_MINES_REVEALED);
  const [iosStep, setIosStep] = useState<number>(1);

  const activeTheme = PALETTES[palette];
  const activeShape = SHAPES[shape];

  const handleSpinPreview = () => {
    const prizes = [
      "Jackpot · 500 WCoin",
      "Giro Gratis",
      "250 GoblinPoint",
      "Pack Joyas UserBank",
      "150 ZCoins",
    ];
    setWheelAngle((prev) => prev + 215 + Math.floor(Math.random() * 140));
    setWheelPrize(prizes[Math.floor(Math.random() * prizes.length)]);
  };

  const toggleMineCell = (idx: number) => {
    setRevealedCells((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="mt-14 lg:mt-16 rounded-2xl onyx-surface overflow-hidden shadow-2xl shadow-black/70">
      {/* Stage Top Chrome Bar */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-white/[0.07] bg-[#09090e] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400 font-mono pl-2 border-l border-white/[0.08]">
            <Lock className="w-3 h-3 text-zinc-500" />
            <span>onyx-cms v4.1.2 · React 19 + Socket.IO</span>
          </div>
        </div>

        {/* Interactive Workspace Switcher */}
        <div
          role="tablist"
          aria-label="Módulos interactivos de Onyx CMS"
          className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0"
        >
          {STAGE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-white text-zinc-950 font-semibold"
                    : "text-zinc-400 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Viewport */}
      <div className="p-4 sm:p-6 lg:p-8 bg-[#07070b]">
        {activeTab === "portal" && (
          <div className="space-y-5">
            {/* Live Estudio de Diseño Toolbar: 6 Palettes + 4 Shapes + 4 Headers */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-zinc-400 mr-1">
                  6 Paletas:
                </span>
                {(Object.keys(PALETTES) as PaletteKey[]).map((key) => {
                  const p = PALETTES[key];
                  const selected = key === palette;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPalette(key)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                        selected
                          ? "border-white/25 bg-white/[0.08] text-white"
                          : "border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-[3px] ${p.swatch}`} />
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-md bg-white/[0.04] p-0.5 border border-white/[0.07]">
                  {(Object.keys(SHAPES) as ShapeKey[]).map((sKey) => (
                    <button
                      key={sKey}
                      type="button"
                      onClick={() => setShape(sKey)}
                      className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                        shape === sKey
                          ? "bg-white/15 text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {SHAPES[sKey].label}
                    </button>
                  ))}
                </div>

                <select
                  aria-label="Estilo de cabecera"
                  value={headerStyle}
                  onChange={(e) => setHeaderStyle(e.target.value as any)}
                  className="bg-white/[0.04] border border-white/[0.08] rounded-md px-2.5 py-1 text-xs text-zinc-200 focus:outline-none"
                >
                  <option value="Barra Horizontal AAA" className="bg-[#0e0e14]">
                    Cabecera: Barra Horizontal AAA
                  </option>
                  <option value="Emblema Central Épico" className="bg-[#0e0e14]">
                    Cabecera: Emblema Central Épico
                  </option>
                  <option value="Doble Franja" className="bg-[#0e0e14]">
                    Cabecera: Doble Franja Profesional
                  </option>
                  <option value="Clásico" className="bg-[#0e0e14]">
                    Cabecera: Clásico Desplegable
                  </option>
                </select>
              </div>
            </div>

            {/* Miniature Live Portal Mockup */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div
                className={`lg:col-span-8 ${activeShape.radiusClass} border ${
                  activeTheme.isLight ? "border-zinc-300" : "border-white/[0.08]"
                } ${activeTheme.surfaceBg} overflow-hidden transition-colors`}
              >
                <div
                  className={`px-6 py-7 bg-gradient-to-br ${activeTheme.bannerGrad} border-b ${
                    activeTheme.isLight ? "border-zinc-300/80" : "border-white/[0.07]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className={`text-xs font-mono ${activeTheme.accentText}`}>
                        {headerStyle} · PWA + Open Graph dinámico
                      </div>
                      <h3
                        className={`mt-1.5 font-display text-xl sm:text-2xl font-bold ${activeTheme.textMain}`}
                      >
                        Portal Dinámico MU Online · S6 a S21
                      </h3>
                      <p className={`mt-1 text-xs sm:text-sm ${activeTheme.textMuted} max-w-lg`}>
                        Visor de Razas/Clases S21, Chat global Socket.IO, Castle Siege,
                        Streamers (YouTube, Twitch, Kick) y Golden Ranking Lua.
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-right font-mono tabular-nums">
                      <div>
                        <div className={`text-lg font-bold ${activeTheme.accentText}`}>
                          1,428
                        </div>
                        <div className={`text-[11px] ${activeTheme.textMuted}`}>
                          En línea
                        </div>
                      </div>
                      <div
                        className={`pl-4 border-l ${
                          activeTheme.isLight ? "border-zinc-300" : "border-white/[0.08]"
                        }`}
                      >
                        <div className={`text-lg font-bold ${activeTheme.textMain}`}>
                          S6–S21
                        </div>
                        <div className={`text-[11px] ${activeTheme.textMuted}`}>
                          Razas Live
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Rankings Preview */}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-semibold ${activeTheme.textMain}`}>
                      /rankings · Resets, Master Resets, PK, Clanes, Rey MU y Baneados
                    </span>
                    <span className={`text-xs font-mono ${activeTheme.accentText}`}>
                      Inspección de PJ
                    </span>
                  </div>
                  <div
                    className={`divide-y ${
                      activeTheme.isLight ? "divide-zinc-200" : "divide-white/[0.06]"
                    } text-xs font-mono tabular-nums`}
                  >
                    {[
                      { pos: "01", name: "KaelenBK", cls: "Dragon Knight", rr: "184 RR", guild: "Vanguard" },
                      { pos: "02", name: "SylphElf", cls: "High Elf", rr: "179 RR", guild: "Aethel" },
                      { pos: "03", name: "DrakonSM", cls: "Soul Wizard", rr: "172 RR", guild: "Vanguard" },
                      { pos: "04", name: "NyxSlayer", cls: "Slayer S21", rr: "168 RR", guild: "Obsidian" },
                    ].map((row) => (
                      <div
                        key={row.pos}
                        className={`py-2.5 flex items-center justify-between gap-4 ${activeTheme.textMuted}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span>{row.pos}</span>
                          <span className={`font-sans font-semibold ${activeTheme.textMain} truncate`}>
                            {row.name}
                          </span>
                          <span className="hidden sm:inline font-sans">{row.cls}</span>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span>{row.guild}</span>
                          <span className={`font-semibold ${activeTheme.accentText}`}>
                            {row.rr}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Castle Siege + Secciones Públicas */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                <div
                  className={`${activeShape.radiusClass} border ${activeTheme.accentBorder} ${activeTheme.cardBg} p-5 transition-colors`}
                >
                  <div className={`flex items-center justify-between text-xs ${activeTheme.textMuted}`}>
                    <span>Castle Siege en vivo</span>
                    <Crown className={`w-4 h-4 ${activeTheme.accentText}`} />
                  </div>
                  <div className={`mt-2 font-display text-lg font-bold ${activeTheme.textMain}`}>
                    Alianza Vanguard
                  </div>
                  <div
                    className={`mt-3 pt-3 border-t ${
                      activeTheme.isLight ? "border-zinc-200" : "border-white/[0.07]"
                    } flex items-center justify-between font-mono text-xs tabular-nums`}
                  >
                    <span className={activeTheme.textMuted}>Temporizador</span>
                    <span className={activeTheme.accentText}>02d 14h 38m</span>
                  </div>
                </div>

                <div
                  className={`${activeShape.radiusClass} border ${
                    activeTheme.isLight ? "border-zinc-300" : "border-white/[0.08]"
                  } ${activeTheme.cardBg} p-5 flex-1 transition-colors`}
                >
                  <div className={`text-xs font-semibold ${activeTheme.textMain} mb-3`}>
                    Rutas Públicas y Comunidad
                  </div>
                  <div className={`space-y-2 text-xs font-mono ${activeTheme.textMuted}`}>
                    <div className="flex justify-between">
                      <span>/news · /wiki · /drops</span>
                      <span className={activeTheme.accentText}>Editor Admin</span>
                    </div>
                    <div className="flex justify-between">
                      <span>/commands · /rules</span>
                      <span>ES / EN</span>
                    </div>
                    <div className="flex justify-between">
                      <span>/suggestions · /wipe-server</span>
                      <span>Votación</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Chat Global Socket.IO</span>
                      <span className="text-emerald-500">En vivo</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "minigames" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0b0b11] p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-mono text-amber-400">
                    RNG Criptográfico + Anti-Trampa
                  </div>
                  <h4 className="font-display text-lg font-bold text-white mt-0.5">
                    Ruleta de Premios
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={handleSpinPreview}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  Girar prueba
                </button>
              </div>

              <div className="my-5 flex items-center justify-center">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <div className="absolute -top-2 z-10 w-0 h-0 border-l-[7px] border-r-[7px] border-t-[11px] border-l-transparent border-r-transparent border-t-amber-400" />
                  <svg
                    viewBox="0 0 120 120"
                    className="w-full h-full transition-transform duration-700 ease-out"
                    style={{ transform: `rotate(${wheelAngle}deg)` }}
                  >
                    <circle cx="60" cy="60" r="56" fill="#13131c" stroke="rgba(245,158,11,0.4)" strokeWidth="2" />
                    <path d="M60 60 L60 6 A54 54 0 0 1 111 43 Z" fill="#f59e0b" fillOpacity="0.28" />
                    <path d="M60 60 L111 43 A54 54 0 0 1 92 104 Z" fill="#27272a" fillOpacity="0.7" />
                    <path d="M60 60 L92 104 A54 54 0 0 1 28 104 Z" fill="#10b981" fillOpacity="0.25" />
                    <path d="M60 60 L28 104 A54 54 0 0 1 9 43 Z" fill="#18181b" fillOpacity="0.85" />
                    <path d="M60 60 L9 43 A54 54 0 0 1 60 6 Z" fill="#f59e0b" fillOpacity="0.14" />
                    <circle cx="60" cy="60" r="14" fill="#09090d" stroke="#f59e0b" strokeWidth="2" />
                  </svg>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between text-xs">
                <span className="text-zinc-400">Resultado demo:</span>
                <span className="font-mono font-semibold text-amber-400">
                  {wheelPrize}
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#0b0b11] p-5 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <div className="text-xs font-mono text-amber-400">
                    Minas del Tesoro (Mines) · Haz clic en las casillas
                  </div>
                  <h4 className="font-display text-lg font-bold text-white mt-0.5">
                    5 Minijuegos integrados al /panel de usuario
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setRevealedCells(DEFAULT_MINES_REVEALED)}
                  className="text-xs text-zinc-400 hover:text-white px-2.5 py-1 rounded border border-white/10 transition-colors"
                >
                  Reiniciar tablero
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2 max-w-xs mx-auto w-full my-2">
                {Array.from({ length: 25 }).map((_, idx) => {
                  const isRevealed = revealedCells.includes(idx);
                  const isTrap = idx === 4 || idx === 16 || idx === 22;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleMineCell(idx)}
                      aria-label={`Casilla ${idx + 1}`}
                      className={`aspect-square rounded-lg border text-xs font-mono font-semibold flex items-center justify-center transition-colors ${
                        isRevealed
                          ? isTrap
                            ? "bg-rose-500/20 border-rose-500/50 text-rose-300"
                            : "bg-amber-500/20 border-amber-500/50 text-amber-300"
                          : "bg-white/[0.03] border-white/[0.08] text-zinc-500 hover:border-amber-500/40 hover:text-zinc-200"
                      }`}
                    >
                      {isRevealed ? (isTrap ? "×" : "◆") : "·"}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-4 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-white font-semibold block">Torre del Diablo (Tower)</span>
                  <span className="text-zinc-400">Ascenso progresivo configurable</span>
                </div>
                <div>
                  <span className="text-white font-semibold block">Raspa y Gana (Scratch)</span>
                  <span className="text-zinc-400">Cartas instantáneas táctiles</span>
                </div>
                <div>
                  <span className="text-white font-semibold block">Lotería</span>
                  <span className="text-zinc-400">Sorteos programables en Admin</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "multiplatform" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-mono text-amber-400">
                PC · Android · MU Web · Página dedicada /ios
              </div>
              <h4 className="font-display text-xl font-bold text-white">
                Multiplataforma y PWA Instalable
              </h4>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Manifiesto PWA dinámico por servidor con iconos PNG nativos, bloque de
                descargas multiplataforma en portada y página /ios con video tutorial.
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                {[
                  { name: "Windows PC", sub: "Cliente .EXE / .ZIP", icon: Monitor },
                  { name: "Android", sub: "Instalador .APK", icon: Smartphone },
                  { name: "Apple iOS", sub: "Página /ios + Video", icon: Tablet },
                  { name: "MU Web", sub: "Navegador + PWA", icon: Globe },
                ].map((plat) => {
                  const Icon = plat.icon;
                  return (
                    <div
                      key={plat.name}
                      className="rounded-xl border border-white/[0.08] bg-[#0b0b11] p-3.5"
                    >
                      <Icon className="w-4 h-4 text-amber-400 mb-2" />
                      <div className="text-xs font-semibold text-white">{plat.name}</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">{plat.sub}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#0b0b11] p-5 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/[0.07]">
                <div>
                  <div className="text-xs font-mono text-amber-400">
                    Ruta dedicada /ios · Editable desde Admin
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    Video Tutorial de Instalación en iPhone e iPad
                  </div>
                </div>
                <div className="inline-flex gap-1">
                  {[1, 2, 3].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setIosStep(step)}
                      className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                        iosStep === step
                          ? "bg-amber-500 text-zinc-950 font-semibold"
                          : "bg-white/[0.05] text-zinc-400 hover:text-white"
                      }`}
                    >
                      Paso {step}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 py-4 items-center">
                <div className="sm:col-span-6 aspect-video rounded-lg border border-white/10 bg-[#060609] flex flex-col items-center justify-center p-4 text-center">
                  <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 mb-2">
                    <Play className="w-4 h-4 ml-0.5" />
                  </div>
                  <div className="text-xs font-medium text-white">
                    Guía iOS · Paso {iosStep}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5 font-mono">
                    YouTube o Video MP4/WebM
                  </div>
                </div>
                <div className="sm:col-span-6 space-y-2">
                  <div className="text-xs font-mono text-amber-400">
                    Paso {iosStep} de 3
                  </div>
                  <h5 className="text-sm font-semibold text-white">
                    {iosStep === 1 && "Accede a /ios desde Safari en tu iPhone"}
                    {iosStep === 2 && "Sigue la guía visual y video de instalación"}
                    {iosStep === 3 && "Instala como PWA o cliente nativo en tu pantalla"}
                  </h5>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {iosStep === 1 &&
                      "Tus jugadores acceden directo desde el bloque multiplataforma en portada."}
                    {iosStep === 2 &&
                      "Video tutorial configurable desde el panel admin sin depender de desarrolladores."}
                    {iosStep === 3 &&
                      "Acceso completo a /panel, rankings y tienda desde cualquier dispositivo Apple."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "market" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#0b0b11] p-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
                <div>
                  <div className="text-xs font-mono text-amber-400">
                    WebShop Oficial · Item.txt / Item.xml / ItemList.xml
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    Personalización: nivel, suerte, skill, excelentes y sockets
                  </div>
                </div>
                <span className="text-xs font-mono text-zinc-400">16 / 25 / 32B</span>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    item: "WebShop S6–S21",
                    opts: "Importador masivo XML/TXT e imágenes de ítems desde Admin",
                    tag: "Entrega al baúl",
                  },
                  {
                    item: "Mercado P2P (/market)",
                    opts: "Compraventa de ítems del baúl y personajes con comisión configurable",
                    tag: "Entre jugadores",
                  },
                  {
                    item: "UserBank & Transferencias",
                    opts: "Banco Web de Joyas, compra de Zen y envío de ZCoins / WCoin",
                    tag: "/panel usuario",
                  },
                  {
                    item: "Servicios & VIP 1–3",
                    opts: "Cambio de Raza/Clase, Nombre y transferencia de PJ entre cuentas",
                    tag: "Auto-renovación",
                  },
                ].map((card) => (
                  <div
                    key={card.item}
                    className="rounded-lg border border-white/[0.07] bg-[#08080c] p-3.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">{card.item}</div>
                      <div className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                        {card.opts}
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-white/[0.06] text-[11px] font-mono text-amber-400">
                      {card.tag}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0b0b11] p-5 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-amber-400">
                  Sistema de Donaciones (/donate)
                </div>
                <div className="text-sm font-semibold text-white mt-0.5">
                  Pasarelas automáticas y métodos manuales
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-lg border border-white/[0.07] bg-[#08080c] p-3">
                    <div className="font-semibold text-emerald-400 mb-1">
                      Acreditación automática en servidor
                    </div>
                    <p className="text-zinc-300 leading-relaxed">
                      PayPal (Checkout / IPN), Stripe, MercadoPago, Coinbase Commerce y
                      Paymentwall.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/[0.07] bg-[#08080c] p-3">
                    <div className="font-semibold text-amber-400 mb-1">
                      Comprobantes + Aprobación Admin
                    </div>
                    <p className="text-zinc-300 leading-relaxed">
                      Binance Pay (tasa automática), Pago Móvil (Bs), Yape (PEN), Nequi
                      (COP), Zelle y Western Union.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/[0.07] text-[11px] font-mono text-zinc-400">
                CashShopData · IGC_CashShop_Data · cspoints
              </div>
            </div>
          </div>
        )}

        {activeTab === "admin" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#0b0b11] p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
                <div>
                  <div className="text-xs font-mono text-amber-400">
                    Panel /admin · Analítica y Starter Mode
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    Gráficas por moneda/pasarela, donadores, votantes y referidos
                  </div>
                </div>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>

              <div className="grid grid-cols-3 gap-4 py-4 font-mono tabular-nums">
                <div>
                  <div className="text-lg sm:text-xl font-bold text-white">Starter</div>
                  <div className="text-[11px] text-zinc-400 font-sans">
                    Nivel, stats, zen e ítems
                  </div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold text-amber-400">XML/TXT</div>
                  <div className="text-[11px] text-zinc-400 font-sans">
                    Importador masivo S6–S21
                  </div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold text-emerald-400">Auto-SQL</div>
                  <div className="text-[11px] text-zinc-400 font-sans">
                    Reparación sin pérdida
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.07] space-y-2 text-xs">
                <div className="flex justify-between text-zinc-300">
                  <span>Herramientas integradas</span>
                  <span className="font-mono text-amber-400">
                    Test Puertos GS · Test SMTP · GMs
                  </span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Fidelización y comunidad</span>
                  <span className="font-mono text-zinc-400">
                    Reset Rewards · Vote Links · Gift Codes
                  </span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Streamers y Moderación</span>
                  <span className="font-mono text-zinc-400">
                    YouTube, Twitch y Kick + Chat Socket.IO
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0b0b11] p-5 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-amber-400">
                  Seguridad Endurecida en Producción
                </div>
                <div className="text-sm font-semibold text-white mt-0.5">
                  Blindaje OWASP + Control IP / HWID
                </div>
                <ul className="mt-4 space-y-2.5 text-xs text-zinc-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>SQL parametrizado, Zod, DOMPurify, Helmet y cabeceras CSP</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Cookies httpOnly JWT, validación CSRF y trust proxy IP</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Rastreo y baneo Cuenta / IP / HWID con expiración y logs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Recuperación SMTP de 1 solo uso (expira en 20 minutos)</span>
                  </li>
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-[11px] font-mono text-zinc-400">
                <span>Aviso auto de versiones</span>
                <span className="text-emerald-400">Gracia offline 48h</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
