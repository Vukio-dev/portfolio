import type { Metadata } from "next";
import Image from "next/image";
import { ActivityCard } from "@/app/_components/activity-card";
import { CertificationCard } from "@/app/_components/certification-card";
import { MilestoneCard } from "@/app/_components/milestone-card";
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_TONES,
  ProjectCard,
} from "@/app/_components/project-card";
import { TechnologyMarquee } from "@/app/_components/technology-marquee";
import { Badge } from "@/components/ui/badge";
import { BrandMark, BrandMonogram } from "@/components/ui/brand-mark";
import { Button } from "@/components/ui/button";
import { HeroAtmosphere } from "@/components/ui/hero-atmosphere";
import { Navbar } from "@/components/ui/navbar";
import { SectionHeader } from "@/components/ui/section-header";
import { Surface, SurfaceInset } from "@/components/ui/surface";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ClusterTopologyDiagram } from "./cluster-topology-diagram";
import { BRAND_SPECIMEN_PORTFOLIO } from "./portfolio-fixture";
import {
  BADGE_STATUS_SPECIMENS,
  BRAND_RAMP,
  NESTED_GEOMETRY_EXAMPLES,
  SPECIMEN_NAV_ITEMS,
  STATUS_SWATCHES,
  SURFACE_ELEVATIONS,
  TYPOGRAPHY_SCALE,
} from "./specimen-catalog";

export const metadata: Metadata = {
  title: "Espécimen de Marca | Darío Martínez Kostyuk (Vukio)",
  description:
    "Sistema de diseño botánico dual en OKLCH, tipografía fluida y geometría concéntrica de Darío Martínez Kostyuk (vukio.dev).",
  alternates: {
    canonical: "/brand",
  },
};

export default function BrandSpecimenPage() {
  const technologyById = new Map(
    BRAND_SPECIMEN_PORTFOLIO.technologies.map((tech) => [tech.id, tech]),
  );
  const milestoneById = new Map(
    BRAND_SPECIMEN_PORTFOLIO.trajectory.milestones.map((milestone) => [
      milestone.id,
      milestone,
    ]),
  );

  return (
    <div className="min-h-dvh text-foreground">
      <div className="sticky top-0 z-40 mx-auto w-full max-w-5xl px-6 pt-4 sm:px-10 sm:pt-6">
        <Navbar
          items={SPECIMEN_NAV_ITEMS}
          cta={{
            label: "Redes y contacto",
            href: "https://linktree.vukio.dev",
            external: true,
          }}
        />
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-6 py-12 sm:px-10 sm:py-16">
        <header
          aria-labelledby="brand-identity-heading"
          className="relative isolate flex min-h-[360px] flex-col justify-between gap-8 overflow-hidden rounded-[36px] border border-border-subtle bg-surface-1 p-6 sm:p-8"
        >
          <HeroAtmosphere />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <BrandMark showMonogram className="text-xl" />
            <span className="rounded-full border border-border-default bg-accent-soft px-3.5 py-1 font-mono text-[length:var(--text-meta)] font-medium text-accent">
              00 · Espécimen de marca · es
            </span>
          </div>

          <div className="relative z-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <Surface
              elevation={2}
              radius={32}
              padding={8}
              className="shrink-0 border-2 border-border-strong"
            >
              <SurfaceInset className="overflow-hidden border border-border-strong">
                <Image
                  src={BRAND_SPECIMEN_PORTFOLIO.vukio.portraitSrc}
                  alt={BRAND_SPECIMEN_PORTFOLIO.vukio.portraitAlt}
                  width={192}
                  height={192}
                  preload
                  sizes="(max-width: 640px) 144px, 176px"
                  className="block size-36 object-cover sm:size-44"
                />
              </SurfaceInset>
            </Surface>

            <div className="flex flex-1 flex-col gap-4">
              <h1
                id="brand-identity-heading"
                className="font-sans font-bold tracking-tight text-foreground"
                style={{ fontSize: "var(--text-display)", lineHeight: 1.08 }}
              >
                Darío Martínez Kostyuk
              </h1>
              <p
                className="max-w-3xl text-foreground-secondary"
                style={{ fontSize: "var(--text-body-lg)", lineHeight: 1.6 }}
              >
                Identidad profesional principal respaldada por el alias técnico{" "}
                <strong className="font-semibold text-foreground">Vukio</strong>{" "}
                (<span className="font-mono text-accent">vukio.dev</span>) para
                ingeniería de sistemas, Rust, Kubernetes, Linux e infraestructura
                autoalojada.
              </p>
            </div>
          </div>

          <Surface
            elevation={2}
            radius={16}
            padding={12}
            className="relative z-10 bg-surface-2/80 backdrop-blur-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <BrandMonogram className="size-10" />
                <div>
                  <p className="font-sans text-sm font-semibold text-foreground">
                    Monograma de navegador{" "}
                    <code className="font-mono text-accent">v_</code> y firma{" "}
                    <code className="font-mono text-accent">vukio.dev</code>
                  </p>
                  <p className="text-xs text-muted">
                    Aislados en un único módulo de marca sin símbolos heredados
                    de Linktree.
                  </p>
                </div>
              </div>
              <SurfaceInset className="border border-border-subtle bg-surface-2 px-3 py-1.5 font-mono text-xs text-foreground-secondary">
                https://vukio.dev · lang=&quot;es&quot;
              </SurfaceInset>
            </div>
          </Surface>
        </header>

        <section
          aria-labelledby="palette-surfaces-heading"
          className="flex flex-col gap-8"
        >
          <SectionHeader
            eyebrow="01 · Color perceptual · hue ≈ 157°"
            title="Paleta botánica y superficies"
            headingId="palette-surfaces-heading"
            description={
              <>
                Escala monocroma en <code className="font-mono">oklch()</code>{" "}
                derivada de Linktree con lienzo blanco luminoso en modo claro y
                pino obsidiana en modo oscuro mediante superficies
                progresivamente más claras y bordes con canal alfa.
              </>
            }
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {BRAND_RAMP.map((swatch) => (
              <Surface
                key={swatch.step}
                elevation={1}
                radius={20}
                padding={12}
                className="flex flex-col gap-2.5"
              >
                <SurfaceInset
                  className="h-12 w-full border border-border-subtle"
                  style={{ backgroundColor: `var(${swatch.token})` }}
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-xs font-semibold text-foreground">
                    brand-{swatch.step}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    {swatch.value}
                  </span>
                </div>
              </Surface>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {SURFACE_ELEVATIONS.map((item) => (
              <Surface
                key={item.elevation}
                elevation={item.elevation}
                radius={28}
                padding={20}
                className="flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-sans text-base font-semibold text-foreground">
                    {item.name}
                  </h3>
                  <span className="font-mono text-xs text-accent">
                    {item.token}
                  </span>
                </div>
                <p className="text-sm text-foreground-secondary">{item.note}</p>
              </Surface>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Surface
              elevation={1}
              radius={28}
              padding={20}
              className="flex flex-col gap-3"
            >
              <h3 className="font-sans text-sm font-semibold text-foreground">
                Estados operativos semánticos
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {STATUS_SWATCHES.map((status) => (
                  <span
                    key={status.label}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs font-medium ${status.className}`}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    <span>{status.label}</span>
                    <span className="opacity-75">({status.detail})</span>
                  </span>
                ))}
              </div>
            </Surface>

            <Surface
              elevation={1}
              radius={28}
              padding={20}
              className="flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-sans text-sm font-semibold text-foreground">
                  Gradiente interpolado en OKLCH
                </h3>
                <code className="font-mono text-xs text-muted">
                  linear-gradient(135deg in oklch, …)
                </code>
              </div>
              <SurfaceInset
                className="h-12 w-full border border-border-subtle"
                style={{ backgroundImage: "var(--gradient-brand)" }}
              />
            </Surface>
          </div>
        </section>

        <section
          aria-labelledby="nested-geometry-heading"
          className="flex flex-col gap-8"
        >
          <SectionHeader
            eyebrow="02 · Radios anidados · r_inner = r_outer - padding"
            title="Geometría concéntrica de superficies"
            headingId="nested-geometry-heading"
            description="Cada contenedor de superficie calcula su radio interior exacto restando el relleno al radio exterior para mantener curvaturas paralelas sin pellizcos ópticos."
          />

          <div className="grid gap-4 md:grid-cols-2">
            {NESTED_GEOMETRY_EXAMPLES.map((example) => (
              <Surface
                key={example.formula}
                elevation={example.elevation}
                radius={example.radius}
                padding={example.padding}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-sans text-base font-semibold text-foreground">
                    {example.title}
                  </h3>
                  <code className="rounded-full border border-border-default bg-accent-soft px-2.5 py-0.5 font-mono text-xs font-medium text-accent">
                    {example.formula}
                  </code>
                </div>
                <SurfaceInset className="border border-border-default bg-surface-3 p-4 text-sm text-foreground-secondary">
                  {example.insetNote}
                </SurfaceInset>
              </Surface>
            ))}
          </div>

          <Surface
            elevation={1}
            radius={28}
            padding={20}
            className="flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-base font-semibold text-foreground">
                Tira horizontal con desvanecimiento lateral
              </h3>
              <code className="font-mono text-xs text-muted">
                mask: linear-gradient(90deg, transparent, …)
              </code>
            </div>
            <TechnologyMarquee technologies={BRAND_SPECIMEN_PORTFOLIO.technologies} />
          </Surface>
        </section>

        <section
          aria-labelledby="typography-scale-heading"
          className="flex flex-col gap-8"
        >
          <SectionHeader
            eyebrow="03 · Tipografía fluida · Red Hat Display + Red Hat Mono"
            title="Escala tipográfica fluida"
            headingId="typography-scale-heading"
            description={
              <>
                Continuidad editorial con Linktree mediante{" "}
                <strong className="font-semibold text-foreground">
                  Red Hat Display
                </strong>{" "}
                combinada con{" "}
                <strong className="font-semibold text-foreground">
                  Red Hat Mono
                </strong>{" "}
                para metadatos técnicos, intervalos temporales y estados
                operativos.
              </>
            }
          />

          <Surface
            elevation={1}
            radius={28}
            padding={20}
            className="flex flex-col divide-y divide-border-subtle"
          >
            {TYPOGRAPHY_SCALE.map((item) => (
              <div
                key={item.role}
                className="flex flex-col gap-2 py-5 first:pt-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted">
                  <span className="font-semibold text-foreground-secondary">
                    {item.role} · {item.family}
                  </span>
                  <code>
                    {item.sizeVar} · {item.spec}
                  </code>
                </div>
                <p
                  className={`${item.mono ? "font-mono" : "font-sans"} ${item.weightClass}`}
                  style={{
                    fontSize: `var(${item.sizeVar})`,
                    lineHeight: item.lineHeight,
                  }}
                >
                  {item.sample}
                </p>
              </div>
            ))}
          </Surface>
        </section>

        <section
          aria-labelledby="interactive-controls-heading"
          className="flex flex-col gap-8"
        >
          <SectionHeader
            eyebrow="04 · Interacción · cubic-bezier(0.23, 1, 0.32, 1)"
            title="Botones y movimiento táctil"
            headingId="interactive-controls-heading"
            description={
              <>
                Píldoras monocromas con respuesta activa{" "}
                <code className="font-mono">scale(0.97)</code>, relleno circular
                radial reservado exclusivamente al CTA principal hacia Linktree
                y grosor de iconos calibrado según el peso tipográfico
                adyacente.
              </>
            }
          />

          <div className="grid gap-4 md:grid-cols-2">
            <Surface
              elevation={1}
              radius={28}
              padding={20}
              className="flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-1.5">
                <h3 className="font-sans text-base font-semibold text-foreground">
                  Variantes de botón
                </h3>
                <p className="text-sm text-foreground-secondary">
                  Tres jerarquías sobre tokens botánicos sin colores de marcas
                  externas ni sombras proyectadas.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary-radial">Primario radial</Button>
                <Button variant="secondary">Acción secundaria</Button>
                <Button variant="ghost">Acción fantasma</Button>
              </div>
              <SurfaceInset className="flex items-center justify-between gap-3 border border-border-subtle bg-surface-2 px-3.5 py-2.5">
                <div className="flex flex-col gap-0.5">
                  <span className="font-sans text-xs font-semibold text-foreground">
                    Conmutador de tema persistente
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    prefers-color-scheme · filter: blur(4px)
                  </span>
                </div>
                <ThemeToggle />
              </SurfaceInset>
            </Surface>

            <Surface
              elevation={1}
              radius={28}
              padding={20}
              className="flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <h3 className="font-sans text-base font-semibold text-foreground">
                  Calibración óptica de trazos SVG
                </h3>
                <p className="text-sm text-foreground-secondary">
                  Cada icono iguala su{" "}
                  <code className="font-mono">stroke-width</code> al peso del
                  texto contiguo.
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <SurfaceInset className="flex items-center justify-between border border-border-subtle bg-surface-2 px-3.5 py-2">
                  <span className="inline-flex items-center gap-2 font-sans text-sm font-normal text-foreground-secondary">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-4 text-accent"
                    >
                      <circle cx="8" cy="8" r="5.5" />
                    </svg>
                    Cuerpo regular (400)
                  </span>
                  <code className="font-mono text-xs text-muted">1.5px</code>
                </SurfaceInset>
                <SurfaceInset className="flex items-center justify-between border border-border-subtle bg-surface-2 px-3.5 py-2">
                  <span className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-foreground">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                      stroke="currentColor"
                      strokeWidth={1.85}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-4 text-accent"
                    >
                      <rect x="3" y="3" width="10" height="10" rx="3" />
                    </svg>
                    Control seminegrita (600)
                  </span>
                  <code className="font-mono text-xs text-muted">1.85px</code>
                </SurfaceInset>
                <SurfaceInset className="flex items-center justify-between border border-border-subtle bg-surface-2 px-3.5 py-2">
                  <span className="inline-flex items-center gap-2 font-sans text-sm font-bold text-foreground">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                      stroke="currentColor"
                      strokeWidth={2.25}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-4 text-accent"
                    >
                      <path d="M3.5 8H12.5M8 3.5V12.5" />
                    </svg>
                    Titular negrita (700)
                  </span>
                  <code className="font-mono text-xs text-muted">2.25px</code>
                </SurfaceInset>
              </div>
            </Surface>
          </div>
        </section>

        <section
          id="proyectos"
          aria-labelledby="projects-specimen-heading"
          className="flex flex-col gap-8"
        >
          <SectionHeader
            eyebrow="05 · Modelo de dominio · Tarjetas sin capturas"
            title="Proyectos de ingeniería de sistemas"
            headingId="projects-specimen-heading"
            description="Tarjetas diseñadas para herramientas CLI, bibliotecas en Rust y clústeres autoalojados: jerarquía tipográfica, estados operativos semánticos, Tecnologías en tipografía monoespaciada y contexto opcional de Hito sin requerir capturas de interfaz."
          />

          <Surface
            elevation={1}
            radius={24}
            padding={16}
            className="flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-sm font-semibold text-foreground">
                Tonos visuales y operativos agnósticos del dominio
              </h3>
              <span className="font-mono text-xs text-muted">
                hue ≈ 157° · cero colores de marcas de terceros
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {BADGE_STATUS_SPECIMENS.map((status) => (
                <Badge key={status} tone={PROJECT_STATUS_TONES[status]}>
                  {PROJECT_STATUS_LABELS[status]}
                </Badge>
              ))}
              <Badge tone="emerald">tono-esmeralda</Badge>
              <Badge tone="mono">tono-mono</Badge>
            </div>
          </Surface>

          <div className="grid gap-5 md:grid-cols-2">
            {BRAND_SPECIMEN_PORTFOLIO.projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                technologyById={technologyById}
                showStatusSlug
                linkedMilestone={
                  project.milestoneId
                    ? milestoneById.get(project.milestoneId)
                    : undefined
                }
                diagramVisual={
                  project.diagram ? (
                    <ClusterTopologyDiagram alt={project.diagram.alt} />
                  ) : undefined
                }
              />
            ))}
          </div>
        </section>

        <section
          id="trayectoria"
          aria-labelledby="trajectory-specimen-heading"
          className="flex flex-col gap-8"
        >
          <SectionHeader
            eyebrow="06 · Modelo de dominio · Cronología inversa"
            title="Trayectoria académica, comunitaria y profesional"
            headingId="trajectory-specimen-heading"
            description="Secuencia en orden cronológico inverso de Hitos activos y cerrados clasificados en formación académica, comunidad y experiencia profesional con atribución explícita de organización e intervalos temporales en Red Hat Mono."
          />

          <div className="flex flex-col gap-4">
            {BRAND_SPECIMEN_PORTFOLIO.trajectory.milestones.map((milestone) => (
              <MilestoneCard key={milestone.id} milestone={milestone} />
            ))}
          </div>
        </section>

        <section
          id="actividades"
          aria-labelledby="activities-specimen-heading"
          className="flex flex-col gap-8"
        >
          <SectionHeader
            eyebrow="07 · Modelo de dominio · Cadencia alterna 16:10"
            title="Actividades, charlas e iniciativas comunitarias"
            headingId="activities-specimen-heading"
            description="Ediciones de eventos, charlas y talleres en orden cronológico inverso sobre tarjetas concéntricas (28px − 16px = 12px) que alternan fotografía o marco de reserva botánico v_ a izquierda y derecha en escritorio y apilan medios arriba en móvil, con Tecnologías opcionales y cero barras de porcentaje."
          />

          <div className="flex flex-col gap-5">
            {BRAND_SPECIMEN_PORTFOLIO.activities.map((activity, index) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                index={index}
                technologyById={technologyById}
                showReserveFrame
                linkedMilestone={
                  activity.milestoneId
                    ? milestoneById.get(activity.milestoneId)
                    : undefined
                }
              />
            ))}
          </div>
        </section>

        <section
          id="certificaciones"
          aria-labelledby="certifications-specimen-heading"
          className="flex flex-col gap-8"
        >
          <SectionHeader
            eyebrow="08 · Modelo de dominio · Tarjetas tipográficas"
            title="Certificaciones y acreditaciones oficiales"
            headingId="certifications-specimen-heading"
            description="Acreditaciones oficiales de idiomas, certificaciones técnicas y cursos con diploma sobre superficies concéntricas sin capturas ni barras de porcentaje."
          />

          <div className="grid gap-5 md:grid-cols-2">
            {BRAND_SPECIMEN_PORTFOLIO.certifications.map((certification) => (
              <CertificationCard
                key={certification.id}
                certification={certification}
                technologyById={technologyById}
                linkedMilestone={
                  certification.milestoneId
                    ? milestoneById.get(certification.milestoneId)
                    : undefined
                }
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
