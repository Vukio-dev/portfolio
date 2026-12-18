import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Surface, SurfaceInset } from "@/components/ui/surface";
import type { Locale } from "@/domain/locale";
import {
  formatPeriod,
  type Milestone,
  type Project,
  type ProjectStatus,
  type Technology,
  type TechnologyId,
} from "@/domain/portfolio";
import { PORTFOLIO_UI_COPY } from "./portfolio-ui-copy";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  "self-hosted": "Self-hosted",
  "open-source": "Open-source",
  production: "On Production",
  wip: "WIP",
  archived: "Archived",
};

export const PROJECT_STATUS_DISPLAY_LABELS: Record<ProjectStatus, string> = {
  "self-hosted": "Self-hosted",
  "open-source": "Open-source",
  production: "On Production",
  wip: "WIP",
  archived: "Archived",
};

export const PROJECT_STATUS_TONES: Record<ProjectStatus, BadgeTone> = {
  "self-hosted": "live",
  "open-source": "live",
  production: "live",
  wip: "wip",
  archived: "archived",
};

export interface ProjectCardProps {
  readonly project: Project;
  readonly technologyById: ReadonlyMap<TechnologyId, Technology>;
  readonly linkedMilestone?: Milestone;
  readonly diagramVisual?: ReactNode;
  readonly diagramCaption?: string;
  readonly showStatusSlug?: boolean;
  readonly wide?: boolean;
  readonly locale?: Locale;
}

export function ProjectCard({
  project,
  technologyById,
  linkedMilestone,
  diagramVisual,
  diagramCaption,
  showStatusSlug = false,
  wide = false,
  locale = "es",
}: ProjectCardProps) {
  const copy = PORTFOLIO_UI_COPY[locale].cards.project;
  const resourceLinks = [
    project.links.repositoryUrl
      ? { label: copy.repositoryLabel, href: project.links.repositoryUrl }
      : null,
    project.links.documentationUrl
      ? { label: copy.documentationLabel, href: project.links.documentationUrl }
      : null,
    project.links.deploymentUrl
      ? { label: copy.deploymentLabel, href: project.links.deploymentUrl }
      : null,
  ].filter((entry): entry is { label: string; href: string } => entry !== null);

  const statusLabel = showStatusSlug
    ? PROJECT_STATUS_LABELS[project.status]
    : PROJECT_STATUS_DISPLAY_LABELS[project.status];
  const caption = diagramCaption ?? project.diagram?.caption;
  const diagramBlock = diagramVisual ? (
    <SurfaceInset className="overflow-hidden border border-border-subtle bg-surface-2">
      <figure className="flex flex-col">
        {diagramVisual}
        {caption ? (
          <figcaption className="border-t border-border-subtle bg-surface-2 px-3 py-2 font-mono text-[11px] text-muted">
            {caption}
          </figcaption>
        ) : null}
      </figure>
    </SurfaceInset>
  ) : null;

  const footerBlock = (
    <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
      <div className="flex flex-wrap gap-2">
        {project.technologyIds.map((techId) => {
          const tech = technologyById.get(techId);
          return <Badge key={techId}>{tech ? tech.name : techId}</Badge>;
        })}
      </div>

      {resourceLinks.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {resourceLinks.map((link) => (
            <Button
              key={link.label}
              variant="secondary"
              href={link.href}
              aria-label={copy.resourceAriaLabel(link.label, project.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-xs"
            >
              {link.label}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );

  const headerAndCopy = (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone={PROJECT_STATUS_TONES[project.status]}>{statusLabel}</Badge>
        <span className="font-mono text-xs tabular-nums text-muted">
          {formatPeriod(project.startDate, project.endDate, locale)}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <h3
          className="font-sans font-medium text-foreground"
          style={{ fontSize: "var(--text-h3)", lineHeight: 1.25 }}
        >
          {project.title}
        </h3>
        <p
          className="text-sm text-foreground-secondary"
          style={{ lineHeight: 1.6 }}
        >
          {project.summary}
        </p>
      </div>

      {linkedMilestone ? (
        <p className="font-mono text-xs text-muted">
          {copy.originPrefix} {linkedMilestone.title} ·{" "}
          {linkedMilestone.organization}
        </p>
      ) : null}
    </div>
  );

  if (wide && diagramBlock) {
    return (
      <Surface
        as="article"
        elevation={1}
        radius={28}
        padding={20}
        className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-x-6 lg:gap-y-5"
      >
        <div className="lg:col-start-1 lg:row-start-1">{headerAndCopy}</div>
        <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center">
          {diagramBlock}
        </div>
        <div className="lg:col-start-1 lg:row-start-2 lg:self-end">
          {footerBlock}
        </div>
      </Surface>
    );
  }

  return (
    <Surface
      as="article"
      elevation={1}
      radius={28}
      padding={20}
      className="flex flex-col justify-between gap-5"
    >
      <div className="flex flex-col gap-4">
        {headerAndCopy}
        {diagramBlock}
      </div>

      {footerBlock}
    </Surface>
  );
}
