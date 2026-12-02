import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Menu,
  Minus,
  Shield,
  Terminal,
  X,
} from "lucide-react";

import heroBannerImg from "../assets/images/hero_onyx_banner_1795186902991.jpg";
import showcasePortalImg from "../assets/images/showcase_portal_pro_1795186904787.jpg";
import showcaseMarketImg from "../assets/images/showcase_market_ucp_1795186926850.jpg";
import showcaseAdminImg from "../assets/images/showcase_admin_studio_1795186889078.jpg";
import showcaseMinigamesImg from "../assets/images/showcase_minigames_pro_1795384947072.jpg";
import showcaseMultiplatformImg from "../assets/images/showcase_multiplatform_pro_1795384947905.jpg";

interface MinigameDetail {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  specs: string[];
}

interface ShowcaseTab {
  id: "portal" | "minigames" | "multiplatform" | "market" | "admin";
  label: string;
  caption: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  highlights: string[];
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
    name: "Ruleta de la Fortuna",
    subtitle: "Rueda SVG geométrica exacta · Sonido sintetizado",
    description:
      "Rueda vectorial con luces perimetrales, rebote físico de flecha y audio sintetizado en tiempo real. Configura casillas personalizadas de Monedas, Jackpot, Giro Gratis o Sin Premio con vista previa en vivo desde el Panel Admin.",
    specs: [
      "1 giro gratis diario opcional para retención diaria",
      "Casillas, probabilidades y premios editables con vista previa en Admin",
      "Aleatoriedad criptográfica verificada en servidor",
    ],
  },
  {
    id: "minas",
    name: "Minas del Tesoro",
    subtitle: "Tablero interactivo 5×5 · Retiro en cualquier turno",
    description:
      "El jugador elige de 1 a 20 trampas ocultas en un tablero de 25 casillas. Cada gema descubierta eleva el multiplicador progresivo en vivo con opción de retiro (Cash Out) en cualquier momento.",
    specs: [
      "1 a 20 trampas configurables con cálculo dinámico de multiplicador",
      "Recuperación automática de sesión ante desconexiones o recargas",
      "Límites de apuesta y control de margen desde el Panel Admin",
    ],
  },
  {
    id: "raspa",
    name: "Raspa y Gana",
    subtitle: "Carta raspable táctil y mouse · 9 joyas de MU",
    description:
      "Experiencia interactiva de raspado con mouse o dedo descubriendo 9 joyas clásicas de MU Online (Creation, Harmony, Soul, Bless, Life y Chaos) con premios instantáneos de hasta ×20.",
    specs: [
      "Soporte fluido para pantalla táctil móvil y cursor en escritorio",
      "Premios multiplicadores hasta ×20 acreditados al instante",
      "Feed en vivo con los últimos ganadores del servidor",
    ],
  },
  {
    id: "loteria",
    name: "Lotería / Pozo Acumulado",
    subtitle: "Cuenta regresiva en vivo · Reparto 60% / 25% / 15%",
    description:
      "Pozo progresivo en tiempo real con compra de boletos de código único, sorteos automáticos programados o manuales desde el Admin, reparto automático en 3 puestos e historial completo de rondas.",
    specs: [
      "Distribución automática de premios: 1.º 60%, 2.º 25% y 3.º 15%",
      "Boletos con código único verificable e historial de ganadores",
      "Ejecución automática al cierre del contador o disparo manual",
    ],
  },
  {
    id: "torre",
    name: "Torre del Diablo",
    subtitle: "Ascenso de 8 pisos · 3 niveles de dificultad",
    description:
      "Desafío vertical de 8 pisos con modos Fácil, Normal e Infernal. Cada piso superado incrementa el multiplicador con retiro instantáneo de ganancias antes de caer en una trampa.",
    specs: [
      "Tres dificultades independientes: Fácil, Normal e Infernal",
      "Multiplicadores progresivos por piso y retiro instantáneo",
      "Integrado directamente con las monedas de tu servidor",
    ],
  },
];

const SHOWCASE_TABS: ShowcaseTab[] = [
  {
    id: "portal",
    label: "Portal y Diseño PRO",
    caption: "Plantilla Clásica Navy (FREE) + Estudio de Diseño PRO",
    title: "Estética RPG oscura de alto impacto con carga en 1 petición",
    description:
      "Portal optimizado con caché Stale-While-Revalidate, estado de puertos en vivo, Castle Siege, Widget Rey del MU / Golden Kill con script Lua descargable y chat comunitario moderable. Con PRO desbloqueas el Estudio de Diseño visual.",
    image: showcasePortalImg,
    imageAlt:
      "Interfaz del portal principal de Onyx CMS v4.1.2 mostrando estado de servidores, rankings de personajes y contadores de eventos",
    highlights: [
      "Paletas PRO exclusivas: Obsidiana, Carmesí, Esmeralda, Azul Real y esquemas a medida",
      "Bordes cuadrados, redondeados o biselados + 4 estilos de cabecera (incluyendo vista Moderna)",
      "Fondo animado con video personalizado y Sliders / Mini-Sliders con enlaces y temporizadores",
      "Rankings de Resets, Clanes con escudo renderizado, PK, Duelos y Eventos con filtro anti-staff",
    ],
  },
  {
    id: "minigames",
    label: "Sala de Minijuegos",
    caption: "Exclusivo PRO · 5 juegos conectados a la economía",
    title: "Cinco minijuegos integrados para dinamizar la economía",
    description:
      "Mantén a tus jugadores activos incluso fuera del cliente del juego con Ruleta SVG, Minas del Tesoro 5×5, Raspa y Gana de joyas MU, Lotería con pozo acumulado y Torre del Diablo de 8 pisos.",
    image: showcaseMinigamesImg,
    imageAlt:
      "Sala de Minijuegos PRO de Onyx CMS v4.1.2 con Ruleta de la Fortuna SVG, tablero Minas del Tesoro 5x5 y Raspa y Gana de joyas",
    highlights: [
      "Aleatoriedad criptográfica en servidor y control de margen de la casa desde Admin",
      "Feed en vivo de últimos ganadores y límites de apuesta configurables",
      "Recuperación automática de sesión en Minas y giro gratis diario en Ruleta",
      "Reparto automático 60% / 25% / 15% en Lotería e historial auditable de rondas",
    ],
  },
  {
    id: "multiplatform",
    label: "Multiplataforma e iOS",
    caption: "Exclusivo PRO · PC, Android, iOS y MU Web",
    title: "Lleva tu servidor a cualquier dispositivo con guía iOS integrada",
    description:
      "Destaca en la portada descargas independientes para Cliente PC (Windows), Android (APK), iOS (iPhone/iPad) y MU Web, acompañado de un módulo dedicado de Guía de Instalación iOS con video tutorial.",
    image: showcaseMultiplatformImg,
    imageAlt:
      "Presentación multiplataforma de Onyx CMS v4.1.2 en monitor de escritorio PC, iPad e iPhone con guía de instalación iOS y teléfono Android",
    highlights: [
      "Bloque promocional multiplataforma con enlaces independientes por sistema operativo",
      "Guía de Instalación iOS paso a paso 100% personalizable desde el Panel Admin",
      "Reproductor de video tutorial compatible con YouTube o subida directa MP4 / WebM",
      "Interfaz completamente adaptable para jugadores desde escritorio, tablet o móvil",
    ],
  },
  {
    id: "market",
    label: "UCP y Mercado P2P",
    caption: "UCP Completo + WebShop y Comercio PRO",
    title: "WebShop XML/TXT hasta Season 21 y Mercado P2P seguro",
    description:
      "Panel de usuario ágil con avatares de clase hasta Season 21, Reset web, reparto de puntos, Clear PK, Unstuck y Banco de Zen. En PRO suma WebShop oficial, Mercado P2P desde el baúl y comercio de personajes.",
    image: showcaseMarketImg,
    imageAlt:
      "Panel de usuario y Mercado P2P de ítems y personajes de Onyx CMS v4.1.2 con banco de monedas y vista de equipamiento",
    highlights: [
      "WebShop Oficial con importador XML/TXT S6–S21 (excelentes, luck, skill, sockets y entrega directa)",
      "Mercado P2P de Ítems directo desde el baúl con comisiones configurables por el Admin",
      "Mercado P2P de Personajes con verificación automática de desconexión y transferencia segura",
      "Cambio de Clase hasta Season 21, Cambio de Nombre y transferencia de monedas entre cuentas",
    ],
  },
  {
    id: "admin",
    label: "Panel Admin v4.1.2",
    caption: "Control total, seguridad IP/HWID y diagnóstico SQL",
    title: "Administración sin fricción, auditoría y donaciones en vivo",
    description:
      "Gestiona cuentas, rastreo de cuentas relacionadas por IP y HWID, baneos multicapa, pasarelas de pago, comprobantes, VIP 1–3, módulos visuales, SMTP, Wipe de servidor y reparación automática de BD.",
    image: showcaseAdminImg,
    imageAlt:
      "Panel de Administración ACP v4.1.2 de Onyx CMS con gráficas de ingresos, métricas activas y selector de paletas del Estudio de Diseño",
    highlights: [
      "Rastreo y baneo por Cuenta, IP y HWID con detección desde base de datos del juego y web",
      "Donaciones con PayPal, Stripe, MercadoPago, Binance, PagoMóvil, Nequi y gráficas por moneda",
      "Diagnóstico y reparación automática del esquema SQL + herramienta de Wipe integrada",
      "Activación individual de Plugins, prueba SMTP y logs de auditoría en tiempo real",
    ],
  },
];

const FREE_MODULES = [
  {
    number: "01",
    title: "Portal Principal y Navegación",
    items: [
      "Plantilla Clásica Navy con borde cuadrado y cabecera clásica minimalista",
      "Estadísticas en vivo del servidor: jugadores online, cuentas, personajes, clanes y estado de puertos",
      "Noticias y anuncios con editor enriquecido + calendario y temporizadores en vivo de Eventos e Invasiones",
      "Widget de Castle Siege (dueño, alianza y contador) y Widget Rey del MU / Golden Kill con script Lua descargable",
      "Chat en vivo comunitario con moderación (silenciar usuarios) + Descargas, Reglas, Comandos y Wiki editable",
    ],
  },
  {
    number: "02",
    title: "Rankings Completos",
    items: [
      "Ranking de Resets, Grand Resets y Nivel en tiempo real",
      "Ranking de Clanes (Guilds) con escudo renderizado automáticamente",
      "Ranking de Asesinos (PK / Killers), Duelos y Eventos (Blood Castle, Devil Square, Chaos Castle, Rey MU)",
      "Buscador instantáneo de personajes y filtro desde el Admin para ocultar cuentas y clanes del Staff",
    ],
  },
  {
    number: "03",
    title: "Cuenta y Panel de Usuario Básico",
    items: [
      "Registro, inicio de sesión, recuperación de contraseña vía SMTP y cambio de clave o correo",
      "Gestión de personajes con estadísticas completas y avatares de clase actualizados hasta Season 21",
      "Reset web, repartir puntos de estadísticas, limpiar PK y destrabar personaje (Unstuck)",
      "Banco Web (depósito/retiro y compra de Zen) y centro de notificaciones de cuenta",
    ],
  },
  {
    number: "04",
    title: "Panel de Administración Esencial",
    items: [
      "Dashboard con métricas reales del servidor y listado de las últimas 20 cuentas registradas",
      "Búsqueda avanzada, rastreo de cuentas relacionadas por IP/HWID y sistema de baneos (Cuenta, IP y HWID)",
      "Gestión completa de Noticias, Eventos e Invasiones, Descargas, Comandos, Reglas y Wiki",
      "Control individual para activar o desactivar módulos visuales (Plugins) y logs de auditoría",
      "Configuración SMTP con prueba de envío, herramienta de Wipe de servidor y Diagnóstico/Reparación de BD",
    ],
  },
];

const PRO_MODULES = [
  {
    number: "01",
    category: "Sala de Minijuegos (5 Juegos Económicos)",
    items: [
      {
        name: "Ruleta SVG, Minas 5×5, Raspa y Gana, Lotería y Torre del Diablo",
        detail:
          "Cinco juegos integrados a las monedas del servidor con aleatoriedad criptográfica en servidor, feed de ganadores en vivo y control de margen de la casa desde el Admin.",
      },
    ],
  },
  {
    number: "02",
    category: "Servidor Multiplataforma y Guía iOS",
    items: [
      {
        name: "PC (Windows), Android (APK), iOS y MU Web",
        detail:
          "Bloque promocional en portada con enlaces independientes por plataforma y módulo dedicado de Guía de Instalación iOS con pasos editables y video tutorial (YouTube o subida directa MP4/WebM).",
      },
    ],
  },
  {
    number: "03",
    category: "Comercio y Tienda Avanzada",
    items: [
      {
        name: "WebShop Oficial XML/TXT (S6–S21)",
        detail:
          "Importador directo desde tus archivos del emulador con opciones excelentes, luck, skill, sockets y entrega automática.",
      },
      {
        name: "Mercado P2P de Ítems y Personajes",
        detail:
          "Compra y venta de ítems directo desde el baúl con comisiones configurables, y comercio de personajes con verificación de desconexión y traspaso seguro.",
      },
    ],
  },
  {
    number: "04",
    category: "Donaciones, Recargas y Sistema VIP",
    items: [
      {
        name: "Pasarelas Globales y Comprobantes",
        detail:
          "PayPal, Stripe, MercadoPago, Binance, PagoMóvil, Nequi y métodos manuales, con aprobación/rechazo de comprobantes y gráficas de ingresos por moneda.",
      },
      {
        name: "Gestión VIP Avanzada (Niveles 1, 2 y 3)",
        detail:
          "Compra y administración por días o fecha de expiración tanto desde la tienda de usuario como desde el Panel Admin.",
      },
    ],
  },
  {
    number: "05",
    category: "Gamificación y Retención de Comunidad",
    items: [
      {
        name: "Reset Rewards, Vote Rewards, Referidos y Gift Codes",
        detail:
          "Premios automáticos por metas de Resets (monedas, Zen, VIP o ítems), votos con enfriamiento, enlaces únicos de referidos y cupones con límite de usos/expiración.",
      },
      {
        name: "Streamers en Vivo y Encuestas",
        detail:
          "Tarjetas en portada con detección automática en directo de Twitch y TikTok, más encuestas comunitarias con resultados en tiempo real.",
      },
    ],
  },
  {
    number: "06",
    category: "Servicios Avanzados, Soporte y Estudio PRO",
    items: [
      {
        name: "Servicios de Cuenta y Atención al Jugador",
        detail:
          "Cambio de Clase/Raza hasta Season 21, Cambio de Nombre, transferencia de monedas entre cuentas, Tickets de Soporte en vivo y Buzón de Sugerencias con votos.",
      },
      {
        name: "Estudio de Diseño PRO y Sliders",
        detail:
          "Paletas premium (Obsidiana, Carmesí, Esmeralda, Azul Real), bordes configurables, 4 estilos de cabecera (incluyendo Moderna), fondo en video y Sliders/Mini-Sliders con temporizadores.",
      },
    ],
  },
];

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: "Portal, Rankings y Compatibilidad S6–S21",
    detail:
      "MSPro, MuDevs, Louis, IGCN, MuEmu, ZTeam · Inventario 16/25/32 bytes · Caché SWR · Castle Siege, Rey MU y Chat",
    free: true,
    pro: true,
    category: "core",
  },
  {
    feature: "Rastreo IP/HWID, Baneos y Panel Admin Base",
    detail:
      "Dashboard en vivo, últimas 20 cuentas, baneo Cuenta/IP/HWID, Plugins, SMTP, Wipe, Diagnóstico SQL y Logs",
    free: true,
    pro: true,
    category: "core",
  },
  {
    feature: "Sala de Minijuegos: Ruleta, Minas, Raspa y Gana, Lotería y Torre",
    detail:
      "5 juegos con RNG criptográfico, feed de ganadores en vivo, giro diario, cash out y control de margen en Admin",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Servidor Multiplataforma PC / Android / iOS / MU Web + Video Tutorial iOS",
    detail:
      "Bloque multiplataforma en portada y guía paso a paso iOS con YouTube o subida directa MP4/WebM desde Admin",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "WebShop XML/TXT + Mercado P2P de Ítems y Personajes",
    detail:
      "Catálogo S6–S21 con excelentes/sockets/luck/skill, comercio desde baúl con comisiones y venta de personajes",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Donaciones, Pasarelas, Recargas y Gestión VIP 1–3",
    detail:
      "PayPal, Stripe, MercadoPago, Binance, PagoMóvil, Nequi, comprobantes, gráficas de ingresos y VIP por días/fecha",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Reset Rewards, Vote Rewards, Referidos y Código Regalo",
    detail:
      "Metas de Reset con ítems/VIP, votos con enfriamiento, enlaces de invitación y Gift Codes anti-duplicados",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Streamers en Vivo, Encuestas, Tickets y Sugerencias",
    detail:
      "Detección automática en vivo Twitch y TikTok, encuestas en tiempo real, Tickets de soporte y Buzón con votos",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Servicios Avanzados: Cambio de Clase S21, Nombre y Transferencias",
    detail:
      "Cambio de clase/raza hasta Season 21, cambio de nombre de personaje y transferencia segura de monedas",
    free: false,
    pro: true,
    category: "pro",
  },
  {
    feature: "Estudio de Diseño PRO, Temas, Video de Fondo y Sliders",
    detail:
      "Paletas Obsidiana/Carmesí/Esmeralda/Azul Real, bordes, 4 cabeceras, fondo de video y Sliders con temporizadores",
    free: false,
    pro: true,
    category: "pro",
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "¿Con qué emuladores, temporadas y estructuras de baúl es compatible?",
    answer:
      "Onyx CMS v4.1.2 soporta desde Season 6 hasta Season 21 (S6, S8, S12, S14, S16, S17, S18, S19, S20 y S21) con detección automática SQL para MSPro (S6–S21), MuDevs (S6–S21), Louis Emulator, IGCN, MuEmu y ZTeam. Detecta automáticamente inventarios y baúles de 16, 25 y 32 bytes y tablas CashShop (WCoinC, WCoinP, GoblinPoint, Z-Coins y Zen).",
  },
  {
    question: "¿Qué significa paquete autónomo sin instalar node_modules?",
    answer:
      "La distribución comercial viene compilada y protegida en un solo archivo app.js junto al frontend optimizado. No necesitas ejecutar npm install ni compilar nada en tu servidor: solo subes los archivos a tu VPS Windows o Linux con Node.js 18, 20, 22 o 24+, arrancas con node app.js (o PM2) y completas el instalador web en /install.",
  },
  {
    question: "¿Puedo comenzar en Edición FREE y actualizar luego a PRO sin perder datos?",
    answer:
      "Sí. Ambas ediciones comparten la misma base, tablas y rendimiento con caché inteligente. Cuando adquieras tu Licencia PRO Vitalicia, solo activas tu clave desde el Panel Admin y se desbloquean al instante la Sala de Minijuegos, Multiplataforma, WebShop, Mercado P2P y el Estudio de Diseño PRO sin reinstalar ni tocar tu SQL Server.",
  },
  {
    question: "¿Cómo funciona la Licencia PRO Vitalicia ($200) y la activación?",
    answer:
      "La Licencia PRO Vitalicia tiene un pago único de $200 sin mensualidades e incluye instalación gratuita y soporte prioritario. Solo debes crear tu cuenta en el portal y solicitar la activación por WhatsApp; una vez activada por el administrador, podrás gestionar tu clave y modificar tu dominio o IP desde el Área de Cliente.",
  },
];

function ImageWithFallback({
  src,
  alt,
  className = "",
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#121218] via-[#0c0c10] to-[#08080b] text-zinc-400 p-8 ${className}`}
      >
        <Shield className="w-8 h-8 text-amber-500/70 mb-3" />
        <span className="text-sm font-medium text-zinc-200">{fallbackTitle}</span>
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

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeGameId, setActiveGameId] = useState<string>("ruleta");
  const [activeShowcase, setActiveShowcase] = useState<ShowcaseTab["id"]>("portal");
  const [activeEdition, setActiveEdition] = useState<"free" | "pro">("pro");
  const [tableFilter, setTableFilter] = useState<"all" | "core" | "pro">("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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
        // Graceful fallback if offline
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

  const currentGame =
    MINIGAMES.find((g) => g.id === activeGameId) || MINIGAMES[0];

  const currentShowcase =
    SHOWCASE_TABS.find((t) => t.id === activeShowcase) || SHOWCASE_TABS[0];

  const filteredRows = COMPARISON_ROWS.filter((row) => {
    if (tableFilter === "all") return true;
    return row.category === tableFilter;
  });

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#070709]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element wordmark */}
          <a
            href="#inicio"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <span className="w-7 h-7 rounded-md bg-amber-500 text-zinc-950 inline-flex items-center justify-center shrink-0">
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
              href="#novedades"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Novedades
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
              href="#comparativa"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Comparativa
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
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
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

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/[0.08] bg-[#0b0b0f] px-6 py-5 space-y-4">
            <div className="flex flex-col gap-3 text-sm font-medium text-zinc-300">
              <a
                href="#novedades"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Novedades v4.1.2
              </a>
              <a
                href="#arquitectura"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Arquitectura y Compatibilidad
              </a>
              <a
                href="#ediciones"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Ediciones FREE y PRO
              </a>
              <a
                href="#comparativa"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Comparativa
              </a>
              <a
                href="#precios"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-white"
              >
                Precios
              </a>
            </div>
            <div className="pt-3 border-t border-white/[0.08]">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-amber-500 text-zinc-950"
              >
                Área de Cliente
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section id="inicio" className="relative overflow-hidden border-b border-white/[0.08]">
          {/* Atmospheric dark obsidian RPG backdrop with measured contrast scrim */}
          <div className="absolute inset-0 pointer-events-none">
            <ImageWithFallback
              src={heroBannerImg}
              alt="Fortaleza oscura de obsidiana iluminada con fuego ámbar para servidores de MU Online"
              fallbackTitle="Onyx CMS v4.1.2"
              className="w-full h-full object-cover object-center opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#070709]/80 via-[#070709]/70 to-[#070709]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/80 to-transparent" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-16 lg:pt-24 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-amber-400 mb-5">
                  <span>Onyx CMS v4.1.2</span>
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  <span className="text-zinc-300">Season 6 a Season 21</span>
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  <span className="text-zinc-300">Edición FREE y PRO</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight leading-[1.05] text-white [text-wrap:balance] max-w-2xl">
                  CMS web de alto rendimiento para servidores de MU Online
                </h1>

                <p className="mt-6 text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
                  Paquete autónomo compilado en un solo <span className="font-mono text-zinc-100 text-[0.95em]">app.js</span> sin{" "}
                  <span className="font-mono text-zinc-100 text-[0.95em]">node_modules</span>, con detección SQL automática para
                  MSPro, MuDevs, Louis, IGCN, MuEmu y ZTeam. Inicia gratis con la Edición
                  FREE y suma la Sala de Minijuegos, soporte Multiplataforma iOS/Android,
                  WebShop XML/TXT y Mercado P2P con tu licencia PRO.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  {downloadUrl ? (
                    <a
                      href={downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      Descargar Edición FREE
                    </a>
                  ) : (
                    <Link
                      to="/login?mode=register"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      Obtener Edición FREE
                    </Link>
                  )}

                  <a
                    href="#precios"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-zinc-100 border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] transition-colors whitespace-nowrap shrink-0"
                  >
                    Adquirir Licencia PRO
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  {demoUrl && (
                    <a
                      href={demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-zinc-300 hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
                    >
                      Demo en Vivo
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Right Focal Visual Frame */}
              <div className="lg:col-span-5 flex flex-col justify-center">
                <div className="relative rounded-xl overflow-hidden border border-white/15 bg-[#0d0d12] h-full flex flex-col">
                  <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-amber-500/60 to-transparent" />
                  <div className="aspect-video lg:flex-1 relative overflow-hidden">
                    <ImageWithFallback
                      src={showcasePortalImg}
                      alt="Vista previa del portal principal de Onyx CMS v4.1.2"
                      fallbackTitle="Portal Onyx CMS v4.1.2"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-5 py-4 border-t border-white/[0.08] bg-[#0a0a0f] flex items-center justify-between gap-4 text-xs text-zinc-400">
                    <span>Portal RPG · 5 Minijuegos · Multiplataforma · ACP v4.1.2</span>
                    <a
                      href="#novedades"
                      className="text-amber-400 hover:text-amber-300 font-semibold whitespace-nowrap shrink-0"
                    >
                      Ver novedades
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-width 4-column Technical Proof Strip */}
            <div className="mt-14 pt-10 border-t border-white/[0.08] grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                  S6 – S21
                </div>
                <p className="mt-1.5 text-sm text-zinc-400 leading-snug">
                  MSPro, MuDevs, Louis, IGCN, MuEmu y ZTeam · Inventario 16/25/32 bytes
                </p>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                  1 app.js
                </div>
                <p className="mt-1.5 text-sm text-zinc-400 leading-snug">
                  Paquete autónomo sin node_modules para Node.js 18, 20, 22 y 24+
                </p>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-amber-400 tabular-nums">
                  5 Juegos
                </div>
                <p className="mt-1.5 text-sm text-zinc-400 leading-snug">
                  Ruleta SVG, Minas 5×5, Raspa y Gana, Lotería y Torre del Diablo en PRO
                </p>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                  1 Petición
                </div>
                <p className="mt-1.5 text-sm text-zinc-400 leading-snug">
                  Inicio unificado con caché Stale-While-Revalidate e invalidación instantánea
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Novedades v4.1.2 (Interactive Spotlight) */}
        <section id="novedades" className="py-24 px-6 border-b border-white/[0.08] bg-[#0a0a0e]">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-14">
              <p className="text-xs font-medium text-amber-400 mb-3">
                Novedades de lanzamiento · Onyx CMS v4.1.2
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                Tres saltos técnicos diseñados para retener jugadores y multiplicar tu velocidad
              </h2>
              <p className="mt-4 text-base text-zinc-400 leading-relaxed">
                La versión 4.1.2 incorpora la nueva Sala de Minijuegos conectada a la
                economía del servidor, soporte Multiplataforma con Guía iOS en video y un
                motor de caché inteligente con carga inicial en una sola petición.
              </p>
            </div>

            {/* Highlight 1: Sala de Minijuegos Interactive Feature */}
            <div className="rounded-xl border border-white/[0.09] bg-[#0e0e14] overflow-hidden mb-8">
              <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
              <div className="p-6 sm:p-8 border-b border-white/[0.08] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-400 mb-2">
                    <span>01 · Novedad destacada</span>
                    <span aria-hidden="true" className="text-zinc-600">·</span>
                    <span className="text-zinc-400">Exclusivo Edición PRO</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Sala de Minijuegos: 5 juegos integrados a la economía
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-zinc-400 leading-relaxed">
                    Todos respaldados por aleatoriedad criptográfica en servidor, feed en
                    vivo de últimos ganadores y control de margen de la casa y límites desde
                    el Panel Admin.
                  </p>
                </div>

                {/* Interactive Game Selector */}
                <div
                  role="tablist"
                  aria-label="Seleccionar minijuego"
                  className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#07070a] border border-white/[0.08]"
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
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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

              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#09090d]">
                  <div className="aspect-video lg:h-full">
                    <ImageWithFallback
                      src={showcaseMinigamesImg}
                      alt="Sala de Minijuegos PRO con Ruleta de la Fortuna SVG, tablero Minas del Tesoro 5x5 y cartas Raspa y Gana"
                      fallbackTitle="Sala de Minijuegos PRO"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-mono text-amber-400">
                      {currentGame.subtitle}
                    </p>
                    <h4 className="mt-2 font-display text-2xl font-bold text-white">
                      {currentGame.name}
                    </h4>
                    <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                      {currentGame.description}
                    </p>

                    <ul className="mt-6 pt-5 border-t border-white/[0.08] space-y-3">
                      {currentGame.specs.map((spec) => (
                        <li
                          key={spec}
                          className="flex items-start gap-2.5 text-sm text-zinc-400 leading-snug"
                        >
                          <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-5 border-t border-white/[0.08] flex items-center justify-between text-xs text-zinc-500">
                    <span>RNG criptográfico en servidor · Feed en vivo</span>
                    <a
                      href="#precios"
                      className="text-amber-400 hover:text-amber-300 font-semibold whitespace-nowrap shrink-0"
                    >
                      Incluido en PRO
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Highlight 2 & 3: Asymmetric Duo (Multiplatform iOS + Smart Cache Acceleration) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Highlight 2: Multiplataforma + Guía iOS */}
              <article className="lg:col-span-7 rounded-xl border border-white/[0.09] bg-[#0e0e14] overflow-hidden flex flex-col">
                <div className="aspect-[16/9] border-b border-white/[0.08] bg-[#09090d]">
                  <ImageWithFallback
                    src={showcaseMultiplatformImg}
                    alt="Onyx CMS v4.1.2 multiplataforma en PC Windows, iPad, iPhone con guía de instalación iOS y Android"
                    fallbackTitle="Soporte Multiplataforma e iOS"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-400 mb-2">
                      <span>02 · Servidor Multiplataforma</span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-zinc-400">Exclusivo Edición PRO</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      PC, Android, iOS y MU Web con Guía iOS en video
                    </h3>
                    <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                      Bloque promocional en la portada con enlaces independientes para
                      Cliente PC (Windows), Android (APK), iOS (iPhone/iPad) y MU Web.
                      Incluye un módulo dedicado de Guía de Instalación iOS con pasos
                      personalizables y reproductor de video tutorial compatible con YouTube o
                      subida directa de video MP4/WebM desde el Panel Admin.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-mono text-zinc-400">
                    <span>Windows PC</span>
                    <span>Android APK</span>
                    <span>iOS + Video MP4/WebM</span>
                    <span>MU Web</span>
                  </div>
                </div>
              </article>

              {/* Highlight 3: Aceleración de Carga con Caché Inteligente */}
              <article className="lg:col-span-5 rounded-xl border border-white/[0.09] bg-[#0e0e14] p-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-400 mb-2">
                    <span>03 · Aceleración de Carga</span>
                    <span aria-hidden="true" className="text-zinc-600">·</span>
                    <span className="text-zinc-400">Incluido en FREE y PRO</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    Caché inteligente en servidor y portada en 1 sola petición
                  </h3>
                  <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                    Arquitectura reescrita para eliminar consultas redundantes sobre tu SQL
                    Server y entregar una navegación instantánea incluso en aperturas con
                    cientos de jugadores simultáneos.
                  </p>

                  <div className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                    <div className="py-4">
                      <div className="text-sm font-semibold text-white">
                        Carga unificada del inicio
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        Todos los datos críticos de portada (noticias, estado, rankings,
                        Castle Siege y eventos) se resuelven en 1 sola petición optimizada.
                      </p>
                    </div>
                    <div className="py-4">
                      <div className="text-sm font-semibold text-white">
                        Stale-While-Revalidate e invalidación automática
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        Sirve respuestas inmediatas desde memoria mientras actualiza en
                        segundo plano y limpia el caché al instante al editar desde el Admin.
                      </p>
                    </div>
                    <div className="py-4">
                      <div className="text-sm font-semibold text-white">
                        Consultas SQL agrupadas y métricas sin bloqueo
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        Consultas consolidadas y rastreo de visitas en segundo plano que no
                        ralentizan el tiempo de respuesta de la web.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between text-xs text-zinc-400">
                  <span>Multi-idioma ES / EN · Zonas horarias</span>
                  <span className="font-mono text-emerald-400">FREE + PRO</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 3: Compatibilidad y Tecnología Base */}
        <section id="arquitectura" className="py-24 px-6 border-b border-white/[0.08]">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-medium text-amber-400 mb-3">
                Tecnología base · Incluida en FREE y PRO
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                Compatibilidad real desde Season 6 hasta Season 21
              </h2>
              <p className="mt-4 text-base text-zinc-400 leading-relaxed">
                Sin editar código fuente ni lidiar con dependencias rotas en el VPS. Conecta
                tu base SQL Server y deja que el instalador inteligente configure todo por ti.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <article className="lg:col-span-7 bg-[#0d0d12] border border-white/[0.08] rounded-xl p-8 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs text-zinc-500">01</span>
                  <h3 className="mt-3 font-display text-xl font-bold text-white">
                    Detección automática SQL, inventario 16/25/32 bytes y CashShop
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
                    Soporte nativo para Season 6, 8, 12, 14, 16, 17, 18, 19, 20 y Season 21
                    en MSPro (S6–S21), MuDevs (S6–S21), Louis Emulator, IGCN, MuEmu y ZTeam.
                    Detecta automáticamente la estructura de inventario y baúl (16, 25 o 32
                    bytes) junto con tablas de CashShop (WCoinC, WCoinP, GoblinPoint,
                    Z-Coins y Zen).
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-white/[0.06] flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-400 font-mono">
                  <span>MSPro & MuDevs S6–S21</span>
                  <span>Louis · IGCN · MuEmu · ZTeam</span>
                  <span>16 / 25 / 32 bytes</span>
                </div>
              </article>

              <article className="lg:col-span-5 bg-[#0d0d12] border border-white/[0.08] rounded-xl p-8 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs text-zinc-500">02</span>
                  <h3 className="mt-3 font-display text-xl font-bold text-white">
                    Paquete autónomo app.js sin node_modules
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
                    Distribución comercial compilada y protegida en un único archivo{" "}
                    <span className="font-mono text-zinc-200">app.js</span> más el frontend
                    optimizado. No requiere instalar dependencias en el hosting y corre en
                    Node.js 18, 20, 22 y 24+ sobre Windows y Linux.
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-white/[0.06] text-xs text-zinc-400 font-mono">
                  Node.js 18 · 20 · 22 · 24+ · Windows y Linux
                </div>
              </article>

              <article className="lg:col-span-5 bg-[#0d0d12] border border-white/[0.08] rounded-xl p-8 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs text-zinc-500">03</span>
                  <h3 className="mt-3 font-display text-xl font-bold text-white">
                    Instalador web inteligente paso a paso
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
                    Detecta tu emulador SQL automáticamente, crea o repara las tablas web
                    faltantes, admite instalación limpia o sobre una base en producción, y
                    te deja iniciar en modo FREE o activar PRO al instante.
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-white/[0.06] text-xs text-zinc-400 font-mono">
                  Asistente /install · Reparación de esquema SQL
                </div>
              </article>

              <article className="lg:col-span-7 bg-[#0d0d12] border border-white/[0.08] rounded-xl p-8 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs text-zinc-500">04</span>
                  <h3 className="mt-3 font-display text-xl font-bold text-white">
                    Seguridad avanzada, rastreo IP/HWID y diagnóstico SQL
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
                    Autenticación con tokens JWT seguros, defensa anti-fuerza bruta y
                    limitadores de velocidad en login, registro y operaciones económicas.
                    Incluye rastreo de cuentas relacionadas y baneos por Cuenta, IP y HWID
                    (detectados tanto en base de datos del juego como desde la web), más
                    herramientas de diagnóstico y reparación desde el Panel Admin.
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-white/[0.06] flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-400 font-mono">
                  <span>JWT + Rate-Limit</span>
                  <span>Bans Cuenta / IP / HWID</span>
                  <span>Multi-idioma ES / EN</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 4: Interactive Visual Showcase */}
        <section id="capturas" className="py-24 px-6 border-b border-white/[0.08] bg-[#0a0a0e]">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-amber-400 mb-3">
                  Recorrido visual · Plataforma v4.1.2
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                  Explora cada módulo de Onyx CMS por dentro
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Vistas de la plataforma"
                className="inline-flex items-center p-1 rounded-lg bg-[#13131a] border border-white/[0.08] self-start xl:self-auto overflow-x-auto max-w-full"
              >
                {SHOWCASE_TABS.map((tab) => {
                  const isActive = tab.id === activeShowcase;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveShowcase(tab.id)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? "bg-amber-500 text-zinc-950 font-semibold"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 rounded-xl overflow-hidden border border-white/10 bg-[#0d0d12]">
                <div className="aspect-video lg:h-full">
                  <ImageWithFallback
                    src={currentShowcase.image}
                    alt={currentShowcase.imageAlt}
                    fallbackTitle={currentShowcase.label}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#0d0d12] border border-white/[0.08] rounded-xl p-8 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-amber-400">
                    {currentShowcase.caption}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white leading-snug">
                    {currentShowcase.title}
                  </h3>
                  <p className="mt-4 text-sm text-zinc-400 leading-relaxed">
                    {currentShowcase.description}
                  </p>

                  <ul className="mt-6 space-y-3.5 border-t border-white/[0.08] pt-6">
                    {currentShowcase.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm text-zinc-300 leading-snug"
                      >
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-6 border-t border-white/[0.08] flex items-center justify-between gap-4">
                  <span className="text-xs text-zinc-500">
                    Totalmente adaptable a PC, tablet y móvil
                  </span>
                  <a
                    href="#comparativa"
                    className="text-sm font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    Ver comparativa
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Ediciones FREE y PRO Explorer */}
        <section id="ediciones" className="py-24 px-6 border-b border-white/[0.08]">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-amber-400 mb-3">
                  Detalle de módulos · Edición FREE y Edición PRO
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                  Todo lo que incluye cada edición sin letras pequeñas
                </h2>
                <p className="mt-4 text-base text-zinc-400 leading-relaxed">
                  Cambia entre la Edición FREE (100% gratuita para lanzar tu servidor) y la
                  Edición PRO (todo lo de FREE más minijuegos, multiplataforma, economía y
                  Estudio de Diseño).
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Seleccionar edición"
                className="inline-flex items-center p-1 rounded-lg bg-[#121218] border border-white/[0.08] self-start lg:self-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeEdition === "free"}
                  onClick={() => setActiveEdition("free")}
                  className={`px-5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeEdition === "free"
                      ? "bg-white text-zinc-950 font-semibold"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Edición FREE · Gratis
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeEdition === "pro"}
                  onClick={() => setActiveEdition("pro")}
                  className={`px-5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeEdition === "pro"
                      ? "bg-amber-500 text-zinc-950 font-semibold"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Edición PRO · Completa
                </button>
              </div>
            </div>

            {activeEdition === "free" ? (
              <div>
                <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      Edición FREE — Base completa, rápida y segura sin costo
                    </h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      Incluye compatibilidad S6–S21, caché SWR, Plantilla Clásica Navy,
                      rankings con escudos, UCP básico y Panel Admin con rastreo IP/HWID.
                    </p>
                  </div>
                  <a
                    href="#precios"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    Descargar versión gratuita
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {FREE_MODULES.map((mod) => (
                    <div
                      key={mod.title}
                      className="bg-[#0d0d12] border border-white/[0.08] rounded-xl p-7"
                    >
                      <div className="font-mono text-xs text-zinc-500 mb-2">
                        {mod.number}
                      </div>
                      <h4 className="font-display text-xl font-bold text-white mb-5">
                        {mod.title}
                      </h4>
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
              </div>
            ) : (
              <div>
                <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      Edición PRO — Todo lo de FREE más 7 suites exclusivas
                    </h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      Desbloquea la Sala de Minijuegos, Multiplataforma con Guía iOS,
                      WebShop XML/TXT, Mercado P2P, pasarelas de pago, VIP 1–3 y Estudio PRO.
                    </p>
                  </div>
                  <a
                    href="#precios"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    Ver Licencia PRO ($200 único)
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {PRO_MODULES.map((group) => (
                    <div
                      key={group.category}
                      className="bg-[#0d0d12] border border-white/[0.08] rounded-xl p-7 flex flex-col"
                    >
                      <div className="font-mono text-xs text-zinc-500 mb-2">
                        {group.number}
                      </div>
                      <h4 className="font-display text-lg font-bold text-amber-400 pb-4 border-b border-white/[0.08]">
                        {group.category}
                      </h4>
                      <div className="mt-5 space-y-5 flex-1">
                        {group.items.map((item) => (
                          <div key={item.name}>
                            <h5 className="text-sm font-semibold text-white">
                              {item.name}
                            </h5>
                            <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
                              {item.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 6: Grouped Comparison Matrix FREE vs PRO */}
        <section id="comparativa" className="py-24 px-6 border-b border-white/[0.08] bg-[#0a0a0e]">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-medium text-amber-400 mb-3">
                  Comparativa por categorías · v4.1.2
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Edición FREE frente a Edición PRO
                </h2>
              </div>

              <div className="inline-flex items-center p-1 rounded-lg bg-[#13131a] border border-white/[0.08] self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setTableFilter("all")}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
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
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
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
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    tableFilter === "pro"
                      ? "bg-amber-500/20 text-amber-300"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Exclusivas PRO (8)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0d0d12]">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#111118] text-xs font-semibold text-zinc-400">
                    <th className="py-4 px-6">Categoría y módulos incluidos</th>
                    <th className="py-4 px-6 w-36 text-center">Edición FREE</th>
                    <th className="py-4 px-6 w-36 text-center text-amber-400">
                      Edición PRO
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
        </section>

        {/* Section 7: Pricing Plans */}
        <section id="precios" className="py-24 px-6 border-b border-white/[0.08]">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-medium text-amber-400 mb-3">
                Licenciamiento transparente · Sin mensualidades
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Elige la edición ideal para tu servidor
              </h2>
              <p className="mt-4 text-base text-zinc-400 leading-relaxed">
                Lanza hoy con la Edición FREE o activa tu Licencia PRO Vitalicia de pago
                único para desbloquear la Sala de Minijuegos, soporte Multiplataforma,
                WebShop, Mercado P2P y Estudio de Diseño PRO.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {/* Plan 1: FREE */}
              <div className="bg-[#0d0d12] border border-white/[0.08] rounded-xl p-8 flex flex-col">
                <p className="text-xs font-medium text-zinc-400">Para arrancar hoy</p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  Edición FREE
                </h3>
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold text-white tabular-nums">
                    $0
                  </span>
                  <span className="text-sm text-zinc-400">gratis para siempre</span>
                </div>
                <p className="mt-4 text-sm text-zinc-400 leading-relaxed">
                  Paquete autónomo listo para producción con Plantilla Clásica Navy,
                  rankings completos, chat, UCP básico y Panel Admin con rastreo IP/HWID.
                </p>

                <ul className="mt-7 space-y-3 text-sm text-zinc-300 flex-1 border-t border-white/[0.08] pt-6">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Portal, Noticias, Rankings con escudos, Castle Siege y Chat</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Panel Admin con Bans Cuenta/IP/HWID, SMTP y Diagnóstico SQL</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Multi-emulador S6–S21 (16/25/32 bytes) y caché inteligente SWR</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Actualizable a PRO sin reinstalar ni tocar tu base SQL</span>
                  </li>
                </ul>

                <div className="mt-8">
                  {downloadUrl ? (
                    <a
                      href={downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-white bg-white/[0.06] border border-white/12 hover:bg-white/[0.12] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      Descargar Edición FREE
                    </a>
                  ) : (
                    <Link
                      to="/login?mode=register"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-white bg-white/[0.06] border border-white/12 hover:bg-white/[0.12] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      Obtener Edición FREE
                    </Link>
                  )}
                </div>
              </div>

              {/* Plan 2: PRO Lifetime ($200) */}
              <div className="bg-[#121218] border border-amber-500/45 rounded-xl p-8 flex flex-col relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-[2px] bg-amber-500" />
                <p className="text-xs font-medium text-amber-400">
                  Recomendado · Licencia vitalicia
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
                  Todo el ecosistema v4.1.2 sin límites: Sala de Minijuegos, soporte
                  Multiplataforma + Guía iOS, WebShop XML/TXT, Mercado P2P, VIP y Estudio PRO.
                </p>

                <ul className="mt-7 space-y-3 text-sm text-zinc-200 flex-1 border-t border-white/[0.08] pt-6">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Licencia PRO vitalicia de por vida sin renovaciones</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>5 Minijuegos (Ruleta, Minas, Raspa, Lotería y Torre) + Multiplataforma iOS</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>WebShop S6–S21, Mercado P2P, Donaciones, VIP 1–3 y Streamers</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Estudio de Diseño PRO, fondos en video, Sliders y Tickets</span>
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
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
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
              <div className="bg-[#0d0d12] border border-white/[0.08] rounded-xl p-8 flex flex-col">
                <p className="text-xs font-medium text-zinc-400">
                  Desarrolladores y revendedores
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
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-white bg-white/[0.06] border border-white/12 hover:bg-white/[0.12] transition-colors whitespace-nowrap"
                  >
                    Consultar Plan Reseller
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 8: Technical Requirements + Quick Deploy + FAQ */}
        <section id="requisitos" className="py-24 px-6 bg-[#0a0a0e]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Technical Requirements */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="text-xs font-medium text-amber-400 mb-3">
                  Requisitos técnicos y despliegue autónomo
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                  Operativo sin instalar node_modules
                </h2>
                <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
                  Se distribuye como un paquete autónomo compilado en{" "}
                  <span className="font-mono text-zinc-200">app.js</span> junto al frontend
                  optimizado para Windows Server y Linux.
                </p>
              </div>

              <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-zinc-400">Entorno</dt>
                  <dd className="text-sm text-white sm:text-right">
                    VPS Windows / Linux o Hosting Node.js
                  </dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-zinc-400">Node.js</dt>
                  <dd className="text-sm font-mono text-white sm:text-right tabular-nums">
                    v18, v20, v22 o v24+
                  </dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-zinc-400">Base de Datos</dt>
                  <dd className="text-sm text-white sm:text-right">
                    SQL Server (2008 R2 – 2022) · Baúl 16/25/32 bytes
                  </dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-sm font-medium text-zinc-400">Emuladores</dt>
                  <dd className="text-sm text-white sm:text-right">
                    MSPro, MuDevs (S6–S21), Louis, IGCN, MuEmu y ZTeam
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl border border-white/[0.08] bg-[#0d0d12] p-6">
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 mb-4">
                  <Terminal className="w-4 h-4 text-amber-400" />
                  <span>Despliegue en 3 pasos</span>
                </div>
                <ol className="space-y-3 text-sm text-zinc-300 font-mono">
                  <li className="flex items-start gap-3">
                    <span className="text-amber-400">01.</span>
                    <span>Sube el paquete autónomo (app.js + frontend) a tu VPS</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-400">02.</span>
                    <span>Ejecuta node app.js (o pm2 start app.js) sin npm install</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-400">03.</span>
                    <span>Abre /install para detección SQL y elige modo FREE o PRO</span>
                  </li>
                </ol>
              </div>
            </div>

            {/* FAQ Accordion */}
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-amber-400 mb-3">
                Preguntas frecuentes
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white mb-8">
                Dudas comunes antes de instalar
              </h2>

              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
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
                        <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed pr-8">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 rounded-xl border border-white/[0.08] bg-[#0d0d12] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    ¿Tienes dudas sobre tu emulador o estructura SQL?
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    Escríbenos directamente por WhatsApp y te asesoramos con la activación
                    PRO o configuración de tu servidor.
                  </p>
                </div>
                <a
                  href={makeWhatsappLink(
                    "Hola, tengo una consulta sobre Onyx CMS v4.1.2"
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-zinc-950 bg-amber-500 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Contactar soporte
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.08] bg-[#070709] py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-sm text-zinc-500">
          <div className="flex items-center gap-2.5 text-zinc-200 font-display font-bold">
            <Shield className="w-4 h-4 text-amber-500" />
            <span>Onyx CMS</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-400">
            <a href="#novedades" className="hover:text-white transition-colors">
              Novedades
            </a>
            <a href="#arquitectura" className="hover:text-white transition-colors">
              Arquitectura
            </a>
            <a href="#ediciones" className="hover:text-white transition-colors">
              FREE y PRO
            </a>
            <a href="#comparativa" className="hover:text-white transition-colors">
              Comparativa
            </a>
            <a href="#precios" className="hover:text-white transition-colors">
              Precios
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
