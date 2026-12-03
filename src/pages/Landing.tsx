import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import ProductStage from "../components/ProductStage";
import PublicGallery from "../components/PublicGallery";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Database,
  Download,
  ExternalLink,
  Layers,
  Menu,
  Minus,
  Monitor,
  Shield,
  Smartphone,
  Tablet,
  Terminal,
  X,
  Zap,
} from "lucide-react";

interface MinigameDetail {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  specs: string[];
}

interface EmulatorDetail {
  id: string;
  name: string;
  seasons: string;
  details: string;
  currencies: string;
}

interface ComparisonRow {
  feature: string;
  detail: string;
  free: boolean;
  pro: boolean;
  category: "core" | "pro";
}

interface FaqItem {
  question: string;
  answer: string;
}

const MINIGAMES: MinigameDetail[] = [
  {
    id: "ruleta",
    name: "Ruleta de Premios",
    subtitle: "Aleatoriedad criptográfica · Vista previa en Admin",
    description:
      "Ruleta interactiva conectada a la economía del servidor con protección anti-trampa. Configura premios en monedas, giros y probabilidades directamente desde el Panel Admin.",
    specs: [
      "RNG criptográfico en servidor con validación anti-trampa",
      "Premios, probabilidades y costos editables desde /admin",
      "Acreditación inmediata en cuenta y registro de actividad",
    ],
  },
  {
    id: "minas",
    name: "Minas del Tesoro (Mines)",
    subtitle: "Tablero 5×5 interactivo · Retiro en vivo",
    description:
      "El jugador elige trampas ocultas en el tablero y descubre gemas aumentando el multiplicador en cada turno, con retiro instantáneo cuando decida asegurar su premio.",
    specs: [
      "Multiplicadores dinámicos calculados de forma segura en servidor",
      "Protección ante recargas o cortes de conexión durante la partida",
      "Límites de apuesta y control de margen desde el Panel Admin",
    ],
  },
  {
    id: "torre",
    name: "Torre del Diablo (Tower)",
    subtitle: "Ascenso por pisos · Niveles de riesgo",
    description:
      "Desafío vertical escalable donde cada piso superado eleva el multiplicador de recompensa, permitiendo cobrar en cualquier escalón antes de fallar.",
    specs: [
      "Múltiples niveles de dificultad y riesgo configurables",
      "Validación completa en backend de cada paso de ascenso",
      "Integrado con las monedas configuradas de tu servidor",
    ],
  },
  {
    id: "raspa",
    name: "Raspa y Gana (Scratch)",
    subtitle: "Experiencia táctil y mouse · Premios al instante",
    description:
      "Tarjetas raspables fluidas tanto en escritorio como en dispositivos móviles, con acreditación instantánea en la economía web o de CashShop.",
    specs: [
      "Soporte nativo para pantalla táctil y puntero de escritorio",
      "Tablas de premios y probabilidades configurables en /admin",
      "Historial verificable de jugadas y recompensas entregadas",
    ],
  },
  {
    id: "loteria",
    name: "Lotería",
    subtitle: "Sorteos configurables · Pozo programable",
    description:
      "Sistema de boletos y sorteos automáticos o manuales desde el Panel Admin para mantener activa la participación diaria de toda la comunidad.",
    specs: [
      "Sorteos programables por calendario o disparo manual en Admin",
      "Boletos verificables con historial transparente de ganadores",
      "Distribución automática de premios al cierre de cada ronda",
    ],
  },
];

const EMULATORS: EmulatorDetail[] = [
  {
    id: "mspro",
    name: "MSPro",
    seasons: "Season 6 – Season 21",
    details:
      "Autodetección inteligente en /install sin modificar tus tablas nativas MEMB_INFO, Character y Guild. Incluye inventario de 25 bytes y clases hasta S21.",
    currencies: "CashShopData · WCoinC · WCoinP · GoblinPoint · ZCoins",
  },
  {
    id: "mudevs",
    name: "MuDevs",
    seasons: "Season 6 – Season 21",
    details:
      "Soporte nativo desde S6 hasta S21 con lectura de baúl de 25 bytes, columnas automáticas de resets, IP/HWID, VIP y sistemas CashShop.",
    currencies: "CashShopData · WCoinC · WCoinP · GoblinPoint",
  },
  {
    id: "louis",
    name: "Louis Emulator",
    seasons: "Season 6 – Season 13",
    details:
      "Compatibilidad directa para esquemas Louis con autodetección de resets, Master Resets, PK, CashShopData y cuentas en texto plano o hash $s1$.",
    currencies: "CashShopData · WCoinC · WCoinP · GoblinPoint",
  },
  {
    id: "igcn",
    name: "IGCN",
    seasons: "Season 12 – Season 21",
    details:
      "Mapeo automático de inventarios de 32 bytes / 64 Hex, tablas IGC_CashShop_Data, nuevas razas hasta Season 21 e importador Item.xml / ItemList.xml.",
    currencies: "IGC_CashShop_Data · WCoinC · WCoinP · GoblinPoint",
  },
  {
    id: "spk",
    name: "SPK 5.2 / SSeMU",
    seasons: "Season 6 – Season 17",
    details:
      "Detección de tablas de cuentas, personajes, columnas de resets, VIP y sistemas de monedas cspoints o CashShop estándar sin edición manual.",
    currencies: "cspoints · CashShopData · WCoinC · WCoinP",
  },
  {
    id: "muemu",
    name: "MuEmu",
    seasons: "Season 6 – Season 16",
    details:
      "Integración probada con inventarios de 16 bytes / 32 Hex, ranking de eventos (BC, DS, CC, Rey MU) y soporte para contraseñas en texto plano o $s1$.",
    currencies: "CashShopData · WCoinC · WCoinP · GoblinPoint",
  },
  {
    id: "zteam",
    name: "ZTeam",
    seasons: "Season 6 – Season 12",
    details:
      "Lectura directa de personajes, escudos de clanes, duelos, columnas de IP/HWID y tablas personalizadas de monedas web.",
    currencies: "CashShopData · cspoints · ZCoins",
  },
  {
    id: "titantech",
    name: "TitanTech / SCF",
    seasons: "Season 6",
    details:
      "Soporte clásico para TitanTech y SCF con inventario 16 bytes / 32 Hex, cuentas texto plano o $s1$ y detección automática de columnas.",
    currencies: "cspoints · CashShopData · WCoin",
  },
];

const FREE_MODULES = [
  {
    number: "01",
    title: "Portada Clásica y Contenido",
    items: [
      "Portada clásica con contador online en vivo, estadísticas y Eventos/Invasiones",
      "Noticias (/news) con editor enriquecido y sanitización segura HTML (DOMPurify)",
      "Descargas (/downloads) con script incluido de Golden Ranking",
      "Secciones editables de Wiki/Guías (/wiki), Comandos (/commands) y Reglas (/rules)",
    ],
  },
  {
    number: "02",
    title: "Rankings Completos",
    items: [
      "Top Resets, Master Resets, PK y Mejores Clanes con escudo renderizado",
      "Rankings de Duelos, Rey MU, Blood Castle, Chaos Castle y Devil Square",
      "Listado público de Baneados (/rankings) e inspección rápida de personaje",
      "Filtro desde Administración para ocultar cuentas y clanes del Staff",
    ],
  },
  {
    number: "03",
    title: "Cuenta y Panel Básico (/panel)",
    items: [
      "Registro, Login (texto plano o hash $s1$) y recuperación segura por enlace SMTP (20 min)",
      "Reset, Repartir Puntos, Limpiar PK y Unstuck (destrabar personaje)",
      "Inspección de personaje, baúl y clan con avatares actualizados",
      "Actualizable a Licencia PRO en 1 clic desde /admin sin perder datos",
    ],
  },
  {
    number: "04",
    title: "Base Técnica y Seguridad Endurecida",
    items: [
      "Backend Node.js (18 a 24+) + Express + TypeScript + MSSQL parametrizado",
      "Sesiones JWT en cookies httpOnly, protección CSRF, Helmet, CSP y Zod",
      "Instalador web guiado en 4 pasos (/install) sin alterar MEMB_INFO/Character/Guild",
      "PWA instalable, fuentes locales y Open Graph dinámico para Discord/WhatsApp",
    ],
  },
];

const PRO_MODULES = [
  {
    number: "01",
    category: "Estudio de Diseño PRO Completo",
    detail:
      "6 Paletas profesionales (Obsidiana & Oro Imperial, Carbono & Titanio, Alabastro & Ónix claro, Carbón Carmesí & Oro, Ébano & Esmeralda Arcano y Clásico Noche), 4 formas (Redondeado, Biselado 45°, Híbrido, Cuadrado), 4 cabeceras, fondo configurable y video de fondo, Sliders y Mini-Sliders.",
  },
  {
    number: "02",
    category: "WebShop + Importador XML/TXT y Mercado P2P",
    detail:
      "WebShop Oficial personalizable (nivel, suerte, skill, excelentes, sockets) con importador masivo desde Item.txt (S6–S8) e Item.xml / ItemList.xml (S12–S21), ítems custom P2P, gestor de imágenes y Mercado P2P (/market) de ítems desde el baúl y personajes con comisión configurable.",
  },
  {
    number: "03",
    category: "Donaciones (/donate) y Sistema VIP 1–3",
    detail:
      "Pasarelas automáticas verificadas en servidor (PayPal Checkout/IPN, Stripe, MercadoPago, Coinbase Commerce, Paymentwall) + métodos manuales con comprobante (Binance Pay con tasa automática, Pago Móvil Bs, Yape PEN, Nequi COP, Zelle, Western Union) y VIP niveles 1 a 3.",
  },
  {
    number: "04",
    category: "5 Minijuegos y Fidelización de Jugadores",
    detail:
      "Ruleta de premios, Minas del Tesoro (Mines), Torre del Diablo (Tower), Raspa y Gana (Scratch) y Lotería con RNG criptográfico y anti-trampa, más Reset Rewards, Vote Rewards con enfriamiento, Referidos y Códigos de Regalo (Gift Codes).",
  },
  {
    number: "05",
    category: "Comunidad, Multiplataforma (/ios) y Servicios",
    detail:
      "Bloque Multiplataforma (PC, Android, MU Web e /ios con video tutorial), Streamers (YouTube, Twitch y Kick) con detección en vivo, Chat global Socket.IO, Encuestas, Sugerencias (/suggestions), Tickets, Banco de Joyas (UserBank), Transferencias, Cambio de Raza/Nombre/PJ y /wipe-server.",
  },
  {
    number: "06",
    category: "Panel /admin Completo y Starter Mode",
    detail:
      "Analítica de visitas e ingresos, rankings internos (donadores, votantes, referidos), aviso automático de actualizaciones, rastreo y baneos Cuenta/IP/HWID con expiración, test de puertos del GameServer, test SMTP, reparación SQL sin pérdida de datos y Starter Mode masivo o para nuevos PJ.",
  },
];

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: "Stack Node.js + React 19 + MSSQL, Instalador /install y Seguridad",
    detail:
      "Node 18–24+, SQL parametrizado, JWT httpOnly, CSRF, Helmet/CSP, Zod, DOMPurify, PWA, fuentes locales y Open Graph dinámico",
    free: true,
    pro: true,
    category: "core",
  },
  {
    feature: "Portada Clásica, Noticias, Rankings Completos, Wiki, Comandos y Reglas",
    detail:
      "8 emuladores S6–S21 (16/25/32B), /rankings (Resets, Master, PK, Clanes, Duelos, Rey MU, BC/CC/DS, Baneados), /downloads + Golden Ranking",
    free: true,
    pro: true,
    category: "core",
  },
  {
    feature: "Estudio de Diseño PRO (6 Paletas, 4 Formas, 4 Cabeceras, Video y Sliders)",
    detail:
      "Obsidiana, Carbono, Alabastro claro, Carmesí, Esmeralda y Clásico Noche · Biselado 45°/Híbrido/Redondeado · 4 Headers y Sliders",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "WebShop Oficial + Importador Item.txt / Item.xml / ItemList.xml",
    detail:
      "Ítems personalizables (nivel, suerte, skill, excelentes, sockets), importador masivo S6–S21 y gestor/subida de imágenes",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Mercado P2P (/market), UserBank de Joyas y Servicios de Cuenta",
    detail:
      "Compraventa de ítems desde el baúl y Mercado de Personajes con comisión, Banco de Joyas, Cambio de Raza/Nombre y Transferencia de PJ",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Donaciones (/donate): 5 Pasarelas Automáticas + 6 Métodos Manuales y VIP 1–3",
    detail:
      "PayPal, Stripe, MercadoPago, Coinbase Commerce, Paymentwall · Binance Pay (tasa auto), Pago Móvil, Yape, Nequi, Zelle, Western Union",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Sala de 5 Minijuegos (Ruleta, Mines, Tower, Scratch y Lotería)",
    detail:
      "Aleatoriedad criptográfica y protección anti-trampa con edición de premios, probabilidades y sorteos desde /admin",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Multiplataforma + Página /ios con Video Tutorial y Guía de Drops (/drops)",
    detail:
      "Enlaces para PC, Android, MU Web e iOS con guía y video en /ios, además de Guía de Drops y página especial /wipe-server",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Streamers (YouTube, Twitch, Kick), Chat Socket.IO, Encuestas y Sugerencias",
    detail:
      "Directorio con detección en vivo y postulación, chat flotante en tiempo real moderable, encuestas emergentes y /suggestions con votos",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Reset Rewards, Vote Rewards, Referidos, Gift Codes, Tickets y Starter Mode",
    detail:
      "Fidelización completa, analítica con gráficas por moneda/pasarela, test de puertos GS, avisos de actualización y Starter Mode",
    free: false,
    pro: true,
    category: "pro",
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "¿Con qué emuladores, inventarios y métodos de contraseña es compatible?",
    answer:
      "Soporta Season 6 a Season 21 en MuEmu, Louis Emulator, MuDevs, MSPro, IGCN (S12–S21), SPK 5.2 / SSeMU, ZTeam y TitanTech / SCF. Detecta inventarios de 16 bytes / 32 Hex, 25 bytes y 32 bytes / 64 Hex, tablas CashShop (CashShopData, WCoinC/WCoinP/GoblinPoint, IGC_CashShop_Data, cspoints) y autenticación en texto plano o hash $s1$.",
  },
  {
    question: "¿El instalador /install modifica mis tablas nativas del GameServer?",
    answer:
      "No. El instalador web guiado en 4 pasos prueba la conexión SQL y autodetecta la estructura de tu base de datos sin modificar tus tablas nativas MEMB_INFO, Character o Guild. Además incluye herramientas en /admin para diagnóstico y reparación automática SQL sin pérdida de datos.",
  },
  {
    question: "¿Cómo protege el paquete comercial el código y qué pasa si el servidor de licencias cae?",
    answer:
      "Se entrega como paquete comercial compilado y ofuscado sin código fuente ni sourcemaps expuestos. La verificación se vincula a tu dominio e incluye un caché de gracia offline de 48 horas para garantizar que tu servidor nunca quede fuera de línea.",
  },
  {
    question: "¿Puedo iniciar con la Edición Gratuita y activar la Licencia PRO ($200) después?",
    answer:
      "Sí. Comienzas gratis con la Edición Gratuita (portada clásica, rankings completos, noticias, descargas, wiki, comandos, reglas y panel básico) y actualizas a PRO en 1 clic sin perder ningún dato. La Licencia PRO es de pago único de $200 vitalicia; tras registrarte, se activa desde WhatsApp.",
  },
];

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeGameId, setActiveGameId] = useState<string>("ruleta");
  const [activeEmulatorId, setActiveEmulatorId] = useState<string>("mspro");
  const [editionsTab, setEditionsTab] = useState<"compare" | "free" | "pro">("compare");
  const [tableFilter, setTableFilter] = useState<"all" | "core" | "pro">("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const [downloadUrl, setDownloadUrl] = useState<string>("");
  const [demoUrl, setDemoUrl] = useState<string>("");
  const [whatsappNumber, setWhatsappNumber] = useState<string>("584242770219");

  useEffect(() => {
    let active = true;
    const loadPublicLinks = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "cms"));
        if (active && snap.exists()) {
          const data = snap.data();
          if (typeof data.downloadUrl === "string") setDownloadUrl(data.downloadUrl.trim());
          if (typeof data.demoUrl === "string") setDemoUrl(data.demoUrl.trim());
          if (typeof data.whatsappNumber === "string" && data.whatsappNumber.trim()) {
            setWhatsappNumber(data.whatsappNumber.trim());
          }
        }
      } catch {
        // Graceful offline fallback
      }
    };
    loadPublicLinks();
    return () => {
      active = false;
    };
  }, []);

  const cleanWhatsapp = whatsappNumber.replace(/[^\d]/g, "") || "584242770219";
  const makeWhatsappLink = (message: string) =>
    `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(message)}`;

  const currentGame = MINIGAMES.find((g) => g.id === activeGameId) || MINIGAMES[0];
  const currentEmulator =
    EMULATORS.find((e) => e.id === activeEmulatorId) || EMULATORS[0];

  const filteredRows = COMPARISON_ROWS.filter((row) => {
    if (tableFilter === "all") return true;
    return row.category === tableFilter;
  });

  const handleCopyDeploy = () => {
    navigator.clipboard.writeText("node app.js");
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-100">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#050507]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand mark */}
          <a
            href="#inicio"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 text-zinc-950 inline-flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 stroke-[2.25]" />
            </span>
            <span>Onyx CMS</span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
          >
            <a
              href="#inicio"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Producto
            </a>
            <a
              href="#galeria"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Galería
            </a>
            <a
              href="#arquitectura"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Arquitectura
            </a>
            <a
              href="#ediciones"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Ediciones
            </a>
            <a
              href="#precios"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Precios
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold bg-white text-zinc-950 hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
            >
              Área de Cliente
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="md:hidden p-2.5 rounded-lg border border-white/10 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/[0.08] bg-[#08080c] px-6 py-5 space-y-4">
            <div className="flex flex-col gap-3 text-sm font-medium text-zinc-300">
              <a
                href="#inicio"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Producto
              </a>
              <a
                href="#galeria"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Galería de Fotos
              </a>
              <a
                href="#arquitectura"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Arquitectura v4.1.2
              </a>
              <a
                href="#ediciones"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Ediciones FREE y PRO
              </a>
              <a
                href="#precios"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Precios
              </a>
              <a
                href="#requisitos"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Requisitos y FAQ
              </a>
            </div>
            <div className="pt-3 border-t border-white/[0.08]">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-white text-zinc-950"
              >
                Área de Cliente
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Section 1: Flagship Hero + Interactive Product Stage */}
        <section id="inicio" className="relative overflow-hidden border-b border-white/[0.07]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 onyx-grid-bg [mask-image:radial-gradient(ellipse_80%_55%_at_50%_0%,#000_40%,transparent_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 inset-x-0 h-[420px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(245,158,11,0.14),transparent_70%)]"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-6 pt-16 sm:pt-20 lg:pt-24 pb-16 lg:pb-24">
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-xs sm:text-sm font-medium text-amber-400 mb-5">
                Onyx CMS v4.1.2 <span className="text-zinc-600 mx-1.5">·</span>
                <span className="text-zinc-300">Node.js + React 19 + Socket.IO + MSSQL</span>
                <span className="text-zinc-600 mx-1.5">·</span>
                <span className="text-zinc-300">Season 6 a Season 21</span>
              </p>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-[-0.03em] leading-[1.03] text-white [text-wrap:balance] mx-auto">
                El CMS profesional moderno para servidores de MU Online.
              </h1>

              <p className="mt-6 text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
                PWA instalable con seguridad endurecida, estudio de diseño con 6 paletas,
                WebShop XML/TXT, Mercado P2P, 5 Minijuegos y pasarelas automáticas. Comienza
                en Edición Gratuita y actualiza a PRO en 1 clic sin perder datos.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                {downloadUrl ? (
                  <a
                    href={downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="onyx-btn inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    Descargar Edición FREE
                  </a>
                ) : (
                  <Link
                    to="/login?mode=register"
                    className="onyx-btn inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    Obtener Edición FREE
                  </Link>
                )}

                <a
                  href="#precios"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-zinc-100 border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0"
                >
                  Licencia PRO · $200
                  <ArrowRight className="w-4 h-4" />
                </a>

                {demoUrl && (
                  <a
                    href={demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-zinc-300 hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    Demo en Vivo
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Interactive Live Product Stage */}
            <ProductStage />

            {/* Clean 4-Column Technical Proof Strip */}
            <div className="mt-14 pt-10 border-t border-white/[0.07] grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                  8 Emuladores
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  MuEmu, Louis, MuDevs, MSPro, IGCN, SPK 5.2/SSeMU, ZTeam y TitanTech
                </p>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                  PWA + OG
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Fuentes locales, iconos PNG nativos y Open Graph dinámico para redes
                </p>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-amber-400 tabular-nums">
                  11 Pasarelas
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  PayPal, Stripe, MercadoPago, Coinbase, Paymentwall + 6 manuales
                </p>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                  48h Gracia
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Paquete compilado protegido con caché offline y verificación por dominio
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Visual Gallery (Admin Managed) */}
        <PublicGallery />

        {/* Section 2: Bento Architecture & v4.1.2 Capabilities */}
        <section id="arquitectura" className="py-24 px-6 border-b border-white/[0.07]">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-14">
              <p className="text-xs font-medium text-amber-400 mb-3">
                Ficha técnica y arquitectura · Onyx CMS v4.1.2
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-white [text-wrap:balance]">
                Stack moderno, seguridad endurecida y economía completa
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Bento 1 (7 cols): Sala de Minijuegos PRO */}
              <article className="lg:col-span-7 onyx-surface rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.07]">
                    <div>
                      <p className="text-xs font-medium text-amber-400">
                        01 · Exclusivo Edición PRO
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-white">
                        5 Minijuegos con protección anti-trampa
                      </h3>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Seleccionar minijuego"
                      className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#050507] border border-white/[0.07]"
                    >
                      {MINIGAMES.map((game) => {
                        const active = game.id === activeGameId;
                        return (
                          <button
                            key={game.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActiveGameId(game.id)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              active
                                ? "bg-amber-500 text-zinc-950 font-semibold"
                                : "text-zinc-400 hover:text-white"
                            }`}
                          >
                            {game.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="text-xs font-mono text-amber-400">
                      {currentGame.subtitle}
                    </div>
                    <h4 className="mt-1.5 font-display text-xl font-bold text-white">
                      {currentGame.name}
                    </h4>
                    <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed max-w-2xl">
                      {currentGame.description}
                    </p>
                  </div>
                </div>

                <ul className="mt-6 pt-5 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {currentGame.specs.map((spec) => (
                    <li
                      key={spec}
                      className="flex items-start gap-2 text-xs text-zinc-300 leading-relaxed"
                    >
                      <Check className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </article>

              {/* Bento 2 (5 cols): Seguridad Endurecida & Stack */}
              <article className="lg:col-span-5 onyx-surface rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-emerald-400">
                      02 · Incluido en FREE y PRO
                    </p>
                    <Zap className="w-4 h-4 text-emerald-400" />
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold text-white">
                    Stack y seguridad de nivel producción
                  </h3>
                  <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">
                    Backend Express + TypeScript + MSSQL y Frontend React 19 + Socket.IO con
                    fuentes locales y Open Graph dinámico.
                  </p>

                  <div className="mt-6 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                    <div className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          SQL parametrizado y escape estricto
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Tablas dinámicas escapadas, validación Zod y sanitización DOMPurify.
                        </p>
                      </div>
                      <span className="font-mono text-xs text-emerald-400 shrink-0">
                        MSSQL
                      </span>
                    </div>
                    <div className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          Cookies httpOnly, CSRF, Helmet y CSP
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Sesiones JWT seguras y limitador por IP real detrás de proxy.
                        </p>
                      </div>
                      <span className="font-mono text-xs text-zinc-400 shrink-0">
                        OWASP
                      </span>
                    </div>
                    <div className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          Recuperación SMTP de 1 solo uso
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Enlaces con expiración de 20 minutos sin enviar claves en texto plano.
                        </p>
                      </div>
                      <span className="font-mono text-xs text-zinc-400 shrink-0">
                        20 min
                      </span>
                    </div>
                  </div>
                </div>
              </article>

              {/* Bento 3 (5 cols): Multiplataforma, /ios & Estudio 6 Paletas */}
              <article className="lg:col-span-5 onyx-surface rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-amber-400">
                    03 · Exclusivo Edición PRO
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-white">
                    Multiplataforma (/ios) y Estudio PRO
                  </h3>
                  <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">
                    6 paletas de color, 4 formas (incluyendo Biselado Armadura 45°), 4
                    cabeceras, video de fondo y página /ios con video tutorial.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/[0.07] bg-[#060609] p-3.5">
                      <Monitor className="w-4 h-4 text-amber-400 mb-2" />
                      <div className="text-xs font-semibold text-white">Cliente PC</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">Descargas directas</div>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#060609] p-3.5">
                      <Smartphone className="w-4 h-4 text-amber-400 mb-2" />
                      <div className="text-xs font-semibold text-white">Android APK</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">Instalación móvil</div>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#060609] p-3.5">
                      <Tablet className="w-4 h-4 text-amber-400 mb-2" />
                      <div className="text-xs font-semibold text-white">Apple iOS (/ios)</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">
                        Guía + Video tutorial
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#060609] p-3.5">
                      <Layers className="w-4 h-4 text-amber-400 mb-2" />
                      <div className="text-xs font-semibold text-white">MU Web & PWA</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">Manifiesto dinámico</div>
                    </div>
                  </div>
                </div>
              </article>

              {/* Bento 4 (7 cols): 8 Emuladores S6-S21 + Inventarios */}
              <article className="lg:col-span-7 onyx-surface rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.07]">
                    <div>
                      <p className="text-xs font-medium text-emerald-400">
                        04 · Incluido en FREE y PRO
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-white">
                        8 Emuladores S6–S21 y Autodetección /install
                      </h3>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Seleccionar emulador"
                      className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#050507] border border-white/[0.07]"
                    >
                      {EMULATORS.map((emu) => {
                        const active = emu.id === activeEmulatorId;
                        return (
                          <button
                            key={emu.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActiveEmulatorId(emu.id)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              active
                                ? "bg-white text-zinc-950 font-semibold"
                                : "text-zinc-400 hover:text-white"
                            }`}
                          >
                            {emu.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                    <div className="sm:col-span-7">
                      <div className="text-xs font-mono text-amber-400">
                        {currentEmulator.seasons}
                      </div>
                      <h4 className="mt-1 font-display text-xl font-bold text-white">
                        {currentEmulator.name}
                      </h4>
                      <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                        {currentEmulator.details}
                      </p>
                      <p className="mt-3 text-xs font-mono text-zinc-300">
                        CashShop: {currentEmulator.currencies}
                      </p>
                    </div>

                    <div className="sm:col-span-5 space-y-3 border-t sm:border-t-0 sm:border-l border-white/[0.07] pt-4 sm:pt-0 sm:pl-6 text-xs text-zinc-300">
                      <div className="flex items-start gap-2">
                        <Database className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>Inventarios 16B (32 Hex), 25B y 32B (64 Hex)</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>Cuentas en texto plano o hash $s1$ del GameServer</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Instalador /install en 4 pasos sin tocar MEMB_INFO</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 3: Unified FREE vs PRO Explorer & Comparison */}
        <section id="ediciones" className="py-24 px-6 border-b border-white/[0.07]">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-amber-400 mb-3">
                  Edición Gratuita vs Licencia PRO · v4.1.2
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-white [text-wrap:balance]">
                  Comienza gratis y desbloquea toda la suite en 1 clic
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Modo de visualización de ediciones"
                className="inline-flex items-center p-1 rounded-xl bg-[#0b0b10] border border-white/[0.08] self-start lg:self-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={editionsTab === "compare"}
                  onClick={() => setEditionsTab("compare")}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    editionsTab === "compare"
                      ? "bg-white text-zinc-950 font-semibold"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Comparativa (10)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={editionsTab === "free"}
                  onClick={() => setEditionsTab("free")}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    editionsTab === "free"
                      ? "bg-white text-zinc-950 font-semibold"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Edición Gratuita
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={editionsTab === "pro"}
                  onClick={() => setEditionsTab("pro")}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    editionsTab === "pro"
                      ? "bg-amber-500 text-zinc-950 font-semibold"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Licencia PRO
                </button>
              </div>
            </div>

            {editionsTab === "compare" && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <p className="text-sm text-zinc-400">
                    Actualiza de Edición Gratuita a PRO en 1 clic desde /admin sin reinstalar ni
                    perder datos.
                  </p>
                  <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0b0b10] border border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setTableFilter("all")}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                        tableFilter === "all"
                          ? "bg-white/10 text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Todas (10)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTableFilter("core")}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                        tableFilter === "core"
                          ? "bg-white/10 text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      En FREE (2)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTableFilter("pro")}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                        tableFilter === "pro"
                          ? "bg-amber-500/20 text-amber-300"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Exclusivas PRO (8)
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl onyx-surface">
                  <table className="w-full text-left border-collapse min-w-[660px]">
                    <thead>
                      <tr className="border-b border-white/[0.08] bg-white/[0.02] text-xs font-semibold text-zinc-400">
                        <th className="py-4 px-6">Categoría y módulos incluidos</th>
                        <th className="py-4 px-6 w-36 text-center">Edición FREE</th>
                        <th className="py-4 px-6 w-36 text-center text-amber-400">
                          Licencia PRO
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-sm">
                      {filteredRows.map((row) => (
                        <tr
                          key={row.feature}
                          className="hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="py-4 px-6">
                            <div className="text-zinc-100 font-semibold">{row.feature}</div>
                            <div className="text-xs text-zinc-400 mt-1 leading-relaxed">
                              {row.detail}
                            </div>
                          </td>
                          <td className="py-4 px-6 text-center align-middle">
                            {row.free ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap">
                                <Check className="w-4 h-4" />
                                Incluido
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 whitespace-nowrap">
                                <Minus className="w-4 h-4" />
                                Solo PRO
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-6 text-center align-middle">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 whitespace-nowrap">
                              <Check className="w-4 h-4" />
                              Incluido
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {editionsTab === "free" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {FREE_MODULES.map((mod) => (
                  <div key={mod.title} className="onyx-surface rounded-2xl p-7">
                    <div className="font-mono text-xs text-zinc-500">{mod.number}</div>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-white mb-5">
                      {mod.title}
                    </h3>
                    <ul className="space-y-3">
                      {mod.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-zinc-300 leading-relaxed"
                        >
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {editionsTab === "pro" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {PRO_MODULES.map((group) => (
                  <div
                    key={group.category}
                    className="onyx-surface rounded-2xl p-7 flex flex-col justify-between"
                  >
                    <div>
                      <div className="font-mono text-xs text-zinc-500">{group.number}</div>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-amber-400 pb-4 border-b border-white/[0.08]">
                        {group.category}
                      </h3>
                      <p className="mt-4 text-sm text-zinc-300 leading-relaxed">
                        {group.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Section 4: Pricing */}
        <section id="precios" className="py-24 px-6 border-b border-white/[0.07]">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-medium text-amber-400 mb-3">
                Licenciamiento transparente · Sin mensualidades
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-white [text-wrap:balance]">
                Elige la edición ideal para tu servidor
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {/* Plan 1: FREE */}
              <div className="onyx-surface rounded-2xl p-8 flex flex-col">
                <p className="text-xs font-medium text-zinc-400">Evaluación / Básico</p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  Edición Gratuita
                </h3>
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold text-white tabular-nums">
                    $0
                  </span>
                  <span className="text-sm text-zinc-400">gratis para siempre</span>
                </div>
                <p className="mt-4 text-sm text-zinc-400 leading-relaxed">
                  Portada clásica, Noticias, Rankings completos, Eventos, Descargas, Wiki,
                  Comandos, Reglas y Panel básico.
                </p>

                <ul className="mt-7 space-y-3 text-sm text-zinc-300 flex-1 border-t border-white/[0.08] pt-6">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>8 emuladores S6–S21 (16/25/32B) + instalador /install</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Registro, Login ($s1$ / plano) y recuperación SMTP 20 min</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Panel básico: Reset, Repartir Puntos y Limpiar PK</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Actualizable a PRO en 1 clic sin perder datos</span>
                  </li>
                </ul>

                <div className="mt-8">
                  {downloadUrl ? (
                    <a
                      href={downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-white/[0.06] border border-white/12 hover:bg-white/[0.12] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      Descargar Edición FREE
                    </a>
                  ) : (
                    <Link
                      to="/login?mode=register"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-white/[0.06] border border-white/12 hover:bg-white/[0.12] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      Obtener Edición FREE
                    </Link>
                  )}
                </div>
              </div>

              {/* Plan 2: PRO Vitalicia ($200) */}
              <div className="rounded-2xl p-8 flex flex-col relative overflow-hidden bg-gradient-to-b from-[#161310] to-[#0b0b10] border border-amber-500/45 shadow-xl shadow-black/50">
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                <p className="text-xs font-medium text-amber-400">
                  Producción Completa · Vitalicia
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  Licencia PRO
                </h3>
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold text-white tabular-nums">
                    $200
                  </span>
                  <span className="text-sm text-zinc-400">pago único</span>
                </div>
                <p className="mt-4 text-sm text-zinc-300 leading-relaxed">
                  Desbloquea WebShop XML/TXT, Mercado P2P, 11 pasarelas de pago, VIP 1–3, 5
                  Minijuegos, /ios, Streamers y Estudio de Diseño PRO completo.
                </p>

                <ul className="mt-7 space-y-3 text-sm text-zinc-200 flex-1 border-t border-white/[0.08] pt-6">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Licencia vitalicia con verificación de dominio + 48h gracia</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>6 paletas, 4 formas, 4 cabeceras, video de fondo y Sliders</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>WebShop + Importador XML/TXT, Mercado P2P y UserBank</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>5 Minijuegos, Pasarelas (/donate), VIP 1–3, Starter Mode y /ios</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Instalación remota gratuita, soporte prioritario y dominio editable</span>
                  </li>
                </ul>

                <div className="mt-8 space-y-3">
                  <a
                    href={makeWhatsappLink(
                      "Hola, quiero adquirir la Licencia PRO Vitalicia ($200) de Onyx CMS v4.1.2"
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="onyx-btn w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold whitespace-nowrap"
                  >
                    Adquirir Licencia PRO
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <Link
                    to="/login?mode=register"
                    className="block text-center text-xs text-zinc-400 hover:text-amber-300 transition-colors py-1"
                  >
                    Regístrate primero en el portal para activar tu licencia
                  </Link>
                </div>
              </div>

              {/* Plan 3: Reseller */}
              <div className="onyx-surface rounded-2xl p-8 flex flex-col">
                <p className="text-xs font-medium text-zinc-400">
                  Desarrolladores y hostings
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  Plan Reseller
                </h3>
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold text-white">
                    A medida
                  </span>
                </div>
                <p className="mt-4 text-sm text-zinc-400 leading-relaxed">
                  Para estudios, hostings y desarrolladores de servidores MU Online que
                  desean ofrecer Onyx CMS v4.1.2 PRO a sus propios clientes.
                </p>

                <ul className="mt-7 space-y-3 text-sm text-zinc-300 flex-1 border-t border-white/[0.08] pt-6">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Paquetes de licencias PRO a precio preferencial</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Panel propio para emitir, editar y revocar licencias</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Opción de marca blanca disponible</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Soporte técnico directo Nivel 2</span>
                  </li>
                </ul>

                <div className="mt-8">
                  <a
                    href={makeWhatsappLink(
                      "Hola, estoy interesado en activar el Plan Reseller de Onyx CMS v4.1.2"
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-white/[0.06] border border-white/12 hover:bg-white/[0.12] transition-colors whitespace-nowrap"
                  >
                    Consultar Plan Reseller
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Deployment & FAQ */}
        <section id="requisitos" className="py-24 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Technical Requirements & Terminal */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="text-xs font-medium text-amber-400 mb-3">
                  Instalador /install en 4 pasos
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                  Paquete comercial protegido listo para arrancar
                </h2>
              </div>

              <div className="rounded-2xl onyx-surface overflow-hidden">
                <div className="px-4 py-3 border-b border-white/[0.07] bg-white/[0.02] flex items-center justify-between text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-2 font-mono">
                    <Terminal className="w-3.5 h-3.5 text-amber-400" />
                    terminal · vps
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyDeploy}
                    className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
                  >
                    {copiedCmd ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
                <ol className="p-5 space-y-3 text-xs sm:text-sm text-zinc-300 font-mono">
                  <li className="flex items-start gap-3">
                    <span className="text-amber-400">01.</span>
                    <span>Sube el paquete compilado y ofuscado (sin código fuente)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-400">02.</span>
                    <span>Ejecuta node app.js en Node.js 18, 20, 22 o 24+</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-400">03.</span>
                    <span>Completa /install en 4 pasos (FREE o PRO)</span>
                  </li>
                </ol>
              </div>

              <dl className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                <div className="py-3.5 flex justify-between gap-4 text-sm">
                  <dt className="text-zinc-400">Stack</dt>
                  <dd className="text-white text-right">
                    Node.js · Express · React 19 · Socket.IO
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4 text-sm">
                  <dt className="text-zinc-400">Node.js</dt>
                  <dd className="font-mono text-white text-right tabular-nums">
                    v18, v20, v22 o v24+
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4 text-sm">
                  <dt className="text-zinc-400">Base de Datos</dt>
                  <dd className="text-white text-right">
                    SQL Server (MSSQL) · 16B / 25B / 32B
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4 text-sm">
                  <dt className="text-zinc-400">Autenticación</dt>
                  <dd className="text-white text-right">Texto plano o Hash $s1$</dd>
                </div>
              </dl>
            </div>

            {/* FAQ & Direct Support */}
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-amber-400 mb-3">
                Preguntas frecuentes
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white mb-8">
                Dudas comunes antes de instalar
              </h2>

              <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.question} className="py-5">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 text-left"
                      >
                        <span className="text-base font-semibold text-white">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-150 ${
                            isOpen ? "rotate-180 text-amber-400" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-sm text-zinc-400 leading-relaxed pr-6">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 rounded-2xl onyx-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    ¿Quieres validar tu emulador o activar tu Licencia PRO?
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    Escríbenos por WhatsApp y te asesoramos con la compatibilidad SQL o
                    activación de tu servidor.
                  </p>
                </div>
                <a
                  href={makeWhatsappLink(
                    "Hola, tengo una consulta sobre Onyx CMS v4.1.2"
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="onyx-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  Contactar soporte
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.07] bg-[#050507] py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-sm text-zinc-500">
          <div className="flex items-center gap-2.5 text-zinc-200 font-display font-bold">
            <Shield className="w-4 h-4 text-amber-500" />
            <span>Onyx CMS</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-400">
            <a href="#inicio" className="hover:text-white transition-colors">
              Producto
            </a>
            <a href="#galeria" className="hover:text-white transition-colors">
              Galería
            </a>
            <a href="#arquitectura" className="hover:text-white transition-colors">
              Arquitectura
            </a>
            <a href="#ediciones" className="hover:text-white transition-colors">
              Ediciones
            </a>
            <a href="#precios" className="hover:text-white transition-colors">
              Precios
            </a>
            <a href="#requisitos" className="hover:text-white transition-colors">
              Requisitos
            </a>
            <Link to="/login" className="hover:text-amber-400 transition-colors">
              Área de Cliente
            </Link>
            <a
              href={makeWhatsappLink(
                "Hola, necesito soporte con Onyx CMS v4.1.2"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              WhatsApp
            </a>
          </div>

          <p className="text-xs text-zinc-500">
            © 2026 Onyx CMS. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
