import type { ProjectStatus } from "@/domain/portfolio";

export const BRAND_RAMP = [
  { step: "50", token: "--brand-50", value: "oklch(0.98 0.01 157)" },
  { step: "100", token: "--brand-100", value: "oklch(0.95 0.022 157)" },
  { step: "200", token: "--brand-200", value: "oklch(0.9 0.042 157)" },
  { step: "300", token: "--brand-300", value: "oklch(0.82 0.078 157.1)" },
  { step: "400", token: "--brand-400", value: "oklch(0.72 0.12 157.1)" },
  { step: "500", token: "--brand-500", value: "oklch(0.556 0.109 157.1)" },
  { step: "600", token: "--brand-600", value: "oklch(0.45 0.092 157.1)" },
  { step: "700", token: "--brand-700", value: "oklch(0.344 0.066 157.2)" },
  { step: "800", token: "--brand-800", value: "oklch(0.26 0.052 157)" },
  { step: "900", token: "--brand-900", value: "oklch(0.2 0.032 157)" },
  { step: "950", token: "--brand-950", value: "oklch(0.145 0.016 157)" },
] as const;

export const SURFACE_ELEVATIONS = [
  {
    elevation: 1 as const,
    name: "Superficie 1",
    token: "--bg-surface-1",
    note: "Elevación base para tarjetas y bloques técnicos sobre el lienzo.",
  },
  {
    elevation: 2 as const,
    name: "Superficie 2",
    token: "--bg-surface-2",
    note: "Contenedores anidados, cabeceras de bloque y marcos interactivos.",
  },
  {
    elevation: 3 as const,
    name: "Superficie 3",
    token: "--bg-surface-3",
    note: "Cota superior de elevación progresiva en modo oscuro sin sombras.",
  },
] as const;

export const STATUS_SWATCHES = [
  {
    label: "Activo",
    detail: "production · self-hosted · open-source",
    className:
      "border-status-live-border bg-status-live-bg text-status-live-fg",
  },
  {
    label: "En progreso",
    detail: "wip",
    className: "border-status-wip-border bg-status-wip-bg text-status-wip-fg",
  },
  {
    label: "Archivado",
    detail: "archived",
    className:
      "border-status-archived-border bg-status-archived-bg text-status-archived-fg",
  },
] as const;

export const NESTED_GEOMETRY_EXAMPLES = [
  {
    title: "Tarjeta técnica estándar",
    formula: "28px − 20px = 8px",
    radius: 28,
    padding: 20,
    elevation: 1 as const,
    insetNote:
      "Bloque interior con radio concéntrico de 8px derivado automáticamente de --surface-inner-radius.",
  },
  {
    title: "Panel destacado de arquitectura",
    formula: "32px − 16px = 16px",
    radius: 32,
    padding: 16,
    elevation: 2 as const,
    insetNote:
      "Marco amplio con relleno compacto de 16px y esquinas interiores concéntricas de 16px.",
  },
] as const;

export const TYPOGRAPHY_SCALE = [
  {
    role: "Titular de portada",
    family: "Red Hat Display · 700",
    spec: "clamp(2.25rem, 1.65rem + 2.6vw, 3.75rem)",
    sizeVar: "--text-display",
    lineHeight: 1.08,
    sample: "Ingeniería de sistemas resilientes sobre Linux y Kubernetes",
    mono: false,
    weightClass: "font-bold tracking-tight text-foreground",
  },
  {
    role: "Encabezado principal",
    family: "Red Hat Display · 700",
    spec: "clamp(1.875rem, 1.45rem + 1.8vw, 2.875rem)",
    sizeVar: "--text-h1",
    lineHeight: 1.14,
    sample: "Infraestructura bare-metal reproducible y trazable",
    mono: false,
    weightClass: "font-bold tracking-tight text-foreground",
  },
  {
    role: "Encabezado de sección",
    family: "Red Hat Display · 700",
    spec: "clamp(1.45rem, 1.2rem + 1.05vw, 2.05rem)",
    sizeVar: "--text-h2",
    lineHeight: 1.2,
    sample: "Arquitectura declarativa y servicios autoalojados",
    mono: false,
    weightClass: "font-bold tracking-tight text-foreground",
  },
  {
    role: "Encabezado de tarjeta",
    family: "Red Hat Display · 700",
    spec: "clamp(1.15rem, 1.05rem + 0.45vw, 1.375rem)",
    sizeVar: "--text-h3",
    lineHeight: 1.25,
    sample: "Plano de control inmutable sobre Talos Linux y eBPF",
    mono: false,
    weightClass: "font-bold tracking-tight text-foreground",
  },
  {
    role: "Introducción destacada",
    family: "Red Hat Display · 400",
    spec: "clamp(1.05rem, 0.98rem + 0.28vw, 1.2rem)",
    sizeVar: "--text-body-lg",
    lineHeight: 1.6,
    sample:
      "Síntesis ejecutiva legible a primera vista para equipos de ingeniería de sistemas y comunidades de software libre.",
    mono: false,
    weightClass: "font-normal text-foreground-secondary",
  },
  {
    role: "Cuerpo técnico",
    family: "Red Hat Display · 400",
    spec: "clamp(0.96875rem, 0.94rem + 0.14vw, 1.0625rem)",
    sizeVar: "--text-body",
    lineHeight: 1.65,
    sample:
      "Lectura serena y accesible tanto en lienzo blanco luminoso como en pino obsidiana, sin depender de capturas comerciales.",
    mono: false,
    weightClass: "font-normal text-foreground-secondary",
  },
  {
    role: "Metadatos monoespaciados",
    family: "Red Hat Mono · 500",
    spec: "clamp(0.78rem, 0.75rem + 0.12vw, 0.85rem)",
    sizeVar: "--text-meta",
    lineHeight: 1.5,
    sample: "rust · kubernetes · talos-linux · 2024—presente · self-hosted",
    mono: true,
    weightClass: "font-medium text-accent",
  },
] as const;

export const SPECIMEN_NAV_ITEMS = [
  { label: "Proyectos", href: "#proyectos" },
  { label: "Trayectoria", href: "#trayectoria" },
  { label: "Actividades", href: "#actividades" },
  { label: "Certificaciones", href: "#certificaciones" },
] as const;

export const BADGE_STATUS_SPECIMENS: readonly ProjectStatus[] = [
  "self-hosted",
  "open-source",
  "production",
  "wip",
  "archived",
];
