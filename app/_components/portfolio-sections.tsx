"use client";

import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import type { Portfolio } from "@/domain/portfolio";
import { ActivityCard } from "./activity-card";
import { CertificationCard } from "./certification-card";
import { HomelabArchitectureDiagram } from "./homelab-architecture-diagram";
import { MilestoneCard } from "./milestone-card";
import { ProjectCard } from "./project-card";

const EXIT_DURATION_MS = 180;
const HOMELAB_PROJECT_ID = "k3s-bare-metal-homelab";

type Phase = "collapsed" | "expanded" | "collapsing";

function useDisclosure() {
  const [phase, setPhase] = useState<Phase>("collapsed");

  useEffect(() => {
    if (phase !== "collapsing") return;
    const reduceMotion =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : true;
    const timer = setTimeout(
      () => setPhase("collapsed"),
      reduceMotion ? 0 : EXIT_DURATION_MS,
    );
    // Si se vuelve a abrir a mitad de la salida, se cancela el desmontaje
    return () => clearTimeout(timer);
  }, [phase]);

  const toggle = useCallback(() => {
    setPhase((current) => (current === "expanded" ? "collapsing" : "expanded"));
  }, []);

  return {
    phase,
    expanded: phase === "expanded",
    showAll: phase !== "collapsed",
    toggle,
  };
}

function Reveal({
  phase,
  order,
  className = "",
  children,
}: {
  readonly phase: "in" | "out" | null;
  readonly order: number;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  const animationClass =
    phase === "in"
      ? "reveal-in"
      : phase === "out"
        ? "reveal-out pointer-events-none"
        : "";

  return (
    <div
      className={`h-full min-h-0 [&>*]:h-full ${animationClass} ${className}`.trim()}
      style={
        phase === "in"
          ? ({
              "--reveal-delay": `${Math.min(order, 6) * 45}ms`,
            } as CSSProperties)
          : undefined
      }
    >
      {children}
    </div>
  );
}

function DisclosureToggle({
  total,
  expanded,
  controlsId,
  headingId,
  onToggle,
}: {
  readonly total: number;
  readonly expanded: boolean;
  readonly controlsId: string;
  readonly headingId: string;
  readonly onToggle: () => void;
}) {
  return (
    <div className="flex justify-start">
      <Button
        type="button"
        variant="secondary"
        aria-expanded={expanded}
        aria-controls={controlsId}
        aria-describedby={headingId}
        onClick={onToggle}
      >
        <span className="tabular-nums">
          {expanded ? "Mostrar destacados" : `Ver todo (${total})`}
        </span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          stroke="currentColor"
          strokeWidth={1.65}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-3.5 shrink-0 transition-transform duration-150 ease-brand motion-reduce:transition-none ${
            expanded ? "rotate-180" : ""
          }`}
        >
          <path d="M4 6.25L8 10.25L12 6.25" />
        </svg>
      </Button>
    </div>
  );
}

export function PortfolioSections({
  portfolio,
}: {
  readonly portfolio: Portfolio;
}) {
  const projectsDisclosure = useDisclosure();
  const activitiesDisclosure = useDisclosure();
  const trajectoryDisclosure = useDisclosure();
  const certificationsDisclosure = useDisclosure();

  const { technologies, projects, activities, trajectory, certifications } =
    portfolio;
  const technologyById = new Map(technologies.map((tech) => [tech.id, tech]));
  const milestoneById = new Map(
    trajectory.milestones.map((milestone) => [milestone.id, milestone]),
  );

  const archivedProjects = projects.filter((project) => !project.featured);
  const visibleProjects = projectsDisclosure.showAll
    ? projects
    : projects.filter((project) => project.featured);

  const archivedActivities = activities.filter(
    (activity) => !activity.featured,
  );
  const visibleActivities = activitiesDisclosure.showAll
    ? activities
    : activities.filter((activity) => activity.featured);

  const archivedMilestones = trajectory.milestones.filter(
    (milestone) => !milestone.featured,
  );
  const visibleMilestones = trajectoryDisclosure.showAll
    ? trajectory.milestones
    : trajectory.milestones.filter((milestone) => milestone.featured);

  const archivedCertifications = certifications.filter(
    (certification) => !certification.featured,
  );
  const visibleCertifications = certificationsDisclosure.showAll
    ? certifications
    : certifications.filter((certification) => certification.featured);

  const phaseFor = (
    featured: boolean,
    disclosure: ReturnType<typeof useDisclosure>,
  ) => {
    if (featured) return null;
    return disclosure.phase === "collapsing" ? "out" : "in";
  };

  return (
    <>
      <section
        id="proyectos"
        aria-labelledby="proyectos-heading"
        className="flex scroll-mt-36 flex-col gap-8 sm:scroll-mt-28"
      >
        <SectionHeader
          eyebrow="01 · Proyectos"
          title="Proyectos personales"
          headingId="proyectos-heading"
          description="Aplicaciones multiplataforma, aplicaciones TUI, self-hosting de Kubernetes en Linux, entre otros proyectos personales."
        />

        <div id="proyectos-list" className="grid gap-5 md:grid-cols-2">
          {visibleProjects.map((project) => {
            const isHomelab = project.id === HOMELAB_PROJECT_ID;
            return (
              <Reveal
                key={project.id}
                phase={phaseFor(project.featured, projectsDisclosure)}
                order={archivedProjects.indexOf(project)}
                className={isHomelab ? "md:col-span-2" : ""}
              >
                <ProjectCard
                  project={project}
                  technologyById={technologyById}
                  linkedMilestone={
                    project.milestoneId
                      ? milestoneById.get(project.milestoneId)
                      : undefined
                  }
                  wide={isHomelab}
                  diagramVisual={
                    isHomelab ? <HomelabArchitectureDiagram /> : undefined
                  }
                />
              </Reveal>
            );
          })}
        </div>

        {archivedProjects.length > 0 ? (
          <DisclosureToggle
            total={projects.length}
            expanded={projectsDisclosure.expanded}
            controlsId="proyectos-list"
            headingId="proyectos-heading"
            onToggle={projectsDisclosure.toggle}
          />
        ) : null}
      </section>

      <section
        id="actividades"
        aria-labelledby="actividades-heading"
        className="flex scroll-mt-36 flex-col gap-8 sm:scroll-mt-28"
      >
        <SectionHeader
          eyebrow="02 · Actividades"
          title="Actividades, talleres y eventos"
          headingId="actividades-heading"
          description="Congresos tecnológicos, talleres universitarios e iniciativas variadas."
        />

        <div id="actividades-list" className="flex flex-col gap-5">
          {visibleActivities.map((activity, visibleIndex) => (
            <Reveal
              key={activity.id}
              phase={phaseFor(activity.featured, activitiesDisclosure)}
              order={archivedActivities.indexOf(activity)}
            >
              <ActivityCard
                activity={activity}
                index={visibleIndex}
                technologyById={technologyById}
                linkedMilestone={
                  activity.milestoneId
                    ? milestoneById.get(activity.milestoneId)
                    : undefined
                }
              />
            </Reveal>
          ))}
        </div>

        {archivedActivities.length > 0 ? (
          <DisclosureToggle
            total={activities.length}
            expanded={activitiesDisclosure.expanded}
            controlsId="actividades-list"
            headingId="actividades-heading"
            onToggle={activitiesDisclosure.toggle}
          />
        ) : null}
      </section>

      <section
        id="trayectoria"
        aria-labelledby="trayectoria-heading"
        className="flex scroll-mt-36 flex-col gap-8 sm:scroll-mt-28"
      >
        <SectionHeader
          eyebrow="03 · Trayectoria"
          title="Trayectoria académica y profesional"
          headingId="trayectoria-heading"
          description="Etapas de formación universitaria, comunidad y experiencia profesional."
        />

        <div id="trayectoria-list" className="flex flex-col gap-4">
          {visibleMilestones.map((milestone) => (
            <Reveal
              key={milestone.id}
              phase={phaseFor(milestone.featured, trajectoryDisclosure)}
              order={archivedMilestones.indexOf(milestone)}
            >
              <MilestoneCard milestone={milestone} />
            </Reveal>
          ))}
        </div>

        {archivedMilestones.length > 0 ? (
          <DisclosureToggle
            total={trajectory.milestones.length}
            expanded={trajectoryDisclosure.expanded}
            controlsId="trayectoria-list"
            headingId="trayectoria-heading"
            onToggle={trajectoryDisclosure.toggle}
          />
        ) : null}
      </section>

      <section
        id="certificaciones"
        aria-labelledby="certificaciones-heading"
        className="flex scroll-mt-36 flex-col gap-8 sm:scroll-mt-28"
      >
        <SectionHeader
          eyebrow="04 · Certificaciones"
          title="Certificaciones y acreditaciones"
          headingId="certificaciones-heading"
          description="Acreditaciones oficiales de idiomas, certificaciones técnicas y cursos reglados con diploma."
        />

        <div
          id="certificaciones-list"
          className={
            visibleCertifications.length > 1
              ? "grid grid-cols-1 gap-5 md:grid-cols-2"
              : "grid grid-cols-1 gap-5"
          }
        >
          {visibleCertifications.map((certification) => (
            <Reveal
              key={certification.id}
              phase={phaseFor(certification.featured, certificationsDisclosure)}
              order={archivedCertifications.indexOf(certification)}
            >
              <CertificationCard
                certification={certification}
                technologyById={technologyById}
                linkedMilestone={
                  certification.milestoneId
                    ? milestoneById.get(certification.milestoneId)
                    : undefined
                }
              />
            </Reveal>
          ))}
        </div>

        {archivedCertifications.length > 0 ? (
          <DisclosureToggle
            total={certifications.length}
            expanded={certificationsDisclosure.expanded}
            controlsId="certificaciones-list"
            headingId="certificaciones-heading"
            onToggle={certificationsDisclosure.toggle}
          />
        ) : null}
      </section>
    </>
  );
}
