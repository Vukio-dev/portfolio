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
import type { Locale } from "@/domain/locale";
import type { Portfolio } from "@/domain/portfolio";
import { ActivityCard } from "./activity-card";
import { CertificationCard } from "./certification-card";
import { HomelabArchitectureDiagram } from "./homelab-architecture-diagram";
import { MilestoneCard } from "./milestone-card";
import { PORTFOLIO_UI_COPY } from "./portfolio-ui-copy";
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
  viewAllLabel,
  showFeaturedLabel,
  expanded,
  controlsId,
  headingId,
  onToggle,
}: {
  readonly viewAllLabel: string;
  readonly showFeaturedLabel: string;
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
          {expanded ? showFeaturedLabel : viewAllLabel}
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
  locale = "es",
}: {
  readonly portfolio: Portfolio;
  readonly locale?: Locale;
}) {
  const copy = PORTFOLIO_UI_COPY[locale];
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

  const {
    projects: projectsCopy,
    activities: activitiesCopy,
    trajectory: trajectoryCopy,
    certifications: certificationsCopy,
  } = copy.sections;

  return (
    <>
      <section
        id={projectsCopy.id}
        aria-labelledby={`${projectsCopy.id}-heading`}
        className="flex scroll-mt-36 flex-col gap-8 sm:scroll-mt-28"
      >
        <SectionHeader
          eyebrow={projectsCopy.eyebrow}
          title={projectsCopy.title}
          headingId={`${projectsCopy.id}-heading`}
          description={projectsCopy.description}
        />

        <div id={`${projectsCopy.id}-list`} className="grid gap-5 md:grid-cols-2">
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
                  locale={locale}
                  diagramVisual={
                    isHomelab ? (
                      <HomelabArchitectureDiagram locale={locale} />
                    ) : undefined
                  }
                />
              </Reveal>
            );
          })}
        </div>

        {archivedProjects.length > 0 ? (
          <DisclosureToggle
            viewAllLabel={copy.disclosure.viewAll(projects.length)}
            showFeaturedLabel={copy.disclosure.showFeatured}
            expanded={projectsDisclosure.expanded}
            controlsId={`${projectsCopy.id}-list`}
            headingId={`${projectsCopy.id}-heading`}
            onToggle={projectsDisclosure.toggle}
          />
        ) : null}
      </section>

      <section
        id={activitiesCopy.id}
        aria-labelledby={`${activitiesCopy.id}-heading`}
        className="flex scroll-mt-36 flex-col gap-8 sm:scroll-mt-28"
      >
        <SectionHeader
          eyebrow={activitiesCopy.eyebrow}
          title={activitiesCopy.title}
          headingId={`${activitiesCopy.id}-heading`}
          description={activitiesCopy.description}
        />

        <div id={`${activitiesCopy.id}-list`} className="flex flex-col gap-5">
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
                locale={locale}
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
            viewAllLabel={copy.disclosure.viewAll(activities.length)}
            showFeaturedLabel={copy.disclosure.showFeatured}
            expanded={activitiesDisclosure.expanded}
            controlsId={`${activitiesCopy.id}-list`}
            headingId={`${activitiesCopy.id}-heading`}
            onToggle={activitiesDisclosure.toggle}
          />
        ) : null}
      </section>

      <section
        id={trajectoryCopy.id}
        aria-labelledby={`${trajectoryCopy.id}-heading`}
        className="flex scroll-mt-36 flex-col gap-8 sm:scroll-mt-28"
      >
        <SectionHeader
          eyebrow={trajectoryCopy.eyebrow}
          title={trajectoryCopy.title}
          headingId={`${trajectoryCopy.id}-heading`}
          description={trajectoryCopy.description}
        />

        <div id={`${trajectoryCopy.id}-list`} className="flex flex-col gap-4">
          {visibleMilestones.map((milestone) => (
            <Reveal
              key={milestone.id}
              phase={phaseFor(milestone.featured, trajectoryDisclosure)}
              order={archivedMilestones.indexOf(milestone)}
            >
              <MilestoneCard milestone={milestone} locale={locale} />
            </Reveal>
          ))}
        </div>

        {archivedMilestones.length > 0 ? (
          <DisclosureToggle
            viewAllLabel={copy.disclosure.viewAll(trajectory.milestones.length)}
            showFeaturedLabel={copy.disclosure.showFeatured}
            expanded={trajectoryDisclosure.expanded}
            controlsId={`${trajectoryCopy.id}-list`}
            headingId={`${trajectoryCopy.id}-heading`}
            onToggle={trajectoryDisclosure.toggle}
          />
        ) : null}
      </section>

      <section
        id={certificationsCopy.id}
        aria-labelledby={`${certificationsCopy.id}-heading`}
        className="flex scroll-mt-36 flex-col gap-8 sm:scroll-mt-28"
      >
        <SectionHeader
          eyebrow={certificationsCopy.eyebrow}
          title={certificationsCopy.title}
          headingId={`${certificationsCopy.id}-heading`}
          description={certificationsCopy.description}
        />

        <div
          id={`${certificationsCopy.id}-list`}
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
                locale={locale}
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
            viewAllLabel={copy.disclosure.viewAll(certifications.length)}
            showFeaturedLabel={copy.disclosure.showFeatured}
            expanded={certificationsDisclosure.expanded}
            controlsId={`${certificationsCopy.id}-list`}
            headingId={`${certificationsCopy.id}-heading`}
            onToggle={certificationsDisclosure.toggle}
          />
        ) : null}
      </section>
    </>
  );
}
