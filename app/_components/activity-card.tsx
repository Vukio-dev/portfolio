import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { BrandMonogram } from "@/components/ui/brand-mark";
import { Button } from "@/components/ui/button";
import { Surface, SurfaceInset } from "@/components/ui/surface";
import type { Locale } from "@/domain/locale";
import {
  formatPeriod,
  type Activity,
  type Milestone,
  type Technology,
  type TechnologyId,
} from "@/domain/portfolio";
import { PORTFOLIO_UI_COPY } from "./portfolio-ui-copy";

export interface ActivityCardProps {
  readonly activity: Activity;
  readonly index: number;
  readonly technologyById: ReadonlyMap<TechnologyId, Technology>;
  readonly linkedMilestone?: Milestone;
  readonly showReserveFrame?: boolean;
  readonly locale?: Locale;
}

export function ActivityCard({
  activity,
  index,
  technologyById,
  linkedMilestone,
  showReserveFrame = false,
  locale = "es",
}: ActivityCardProps) {
  const copy = PORTFOLIO_UI_COPY[locale].cards.activity;
  const mediaSide = index % 2 === 0 ? "left" : "right";
  const periodLabel = formatPeriod(
    activity.startDate,
    activity.endDate,
    locale,
  );
  const technologyIds = activity.technologyIds ?? [];
  const hasMedia = Boolean(activity.imageSrc) || showReserveFrame;
  const gridColsClass =
    mediaSide === "left"
      ? "md:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]"
      : "md:grid-cols-[minmax(0,11fr)_minmax(0,9fr)]";
  const mediaOrderClass = mediaSide === "left" ? "md:order-1" : "md:order-2";
  const copyOrderClass = mediaSide === "left" ? "md:order-2" : "md:order-1";
  const hasFooter = technologyIds.length > 0 || Boolean(activity.url);

  const copyColumn = (
    <div
      className={`flex flex-col justify-between gap-4 ${hasMedia ? copyOrderClass : ""}`.trim()}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="mono">{activity.role}</Badge>
          <span className="font-mono text-xs tabular-nums text-muted">
            {periodLabel}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <h3
            className="font-sans font-medium text-foreground"
            style={{ fontSize: "var(--text-h3)", lineHeight: 1.25 }}
          >
            {activity.title}
          </h3>
          <p className="font-mono text-xs text-foreground-secondary">
            {activity.organization}
          </p>
        </div>

        <p
          className="max-w-3xl whitespace-pre-line text-sm text-foreground-secondary"
          style={{ lineHeight: 1.6 }}
        >
          {activity.summary}
        </p>

        {linkedMilestone ? (
          <p className="font-mono text-xs text-muted">
            {copy.milestonePrefix} {linkedMilestone.title}
          </p>
        ) : null}
      </div>

      {hasFooter ? (
        <div
          className={`flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4 ${
            technologyIds.length > 0 ? "justify-between" : "justify-start"
          }`}
        >
          {technologyIds.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {technologyIds.map((techId) => {
                const tech = technologyById.get(techId);
                return (
                  <Badge key={techId}>{tech ? tech.name : techId}</Badge>
                );
              })}
            </div>
          ) : null}

          {activity.url ? (
            <Button
              variant="secondary"
              href={activity.url}
              aria-label={copy.viewAriaLabel(activity.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-xs"
            >
              {copy.viewLabel}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  if (!hasMedia) {
    return (
      <Surface
        as="article"
        elevation={1}
        radius={28}
        padding={20}
        data-media-side={mediaSide}
      >
        {copyColumn}
      </Surface>
    );
  }

  return (
    <Surface
      as="article"
      elevation={1}
      radius={28}
      padding={16}
      data-media-side={mediaSide}
    >
      <div className={`grid grid-cols-1 gap-5 md:items-center ${gridColsClass}`}>
        <SurfaceInset
          className={`relative aspect-[16/10] w-full overflow-hidden border border-border-subtle bg-surface-2 ${mediaOrderClass}`}
        >
          {activity.imageSrc ? (
            <Image
              src={activity.imageSrc}
              alt={activity.imageAlt ?? ""}
              fill
              sizes="(max-width: 768px) 100vw, 45vw"
              unoptimized={!activity.imageSrc.startsWith("/")}
              className="object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full w-full flex-col justify-between p-4 sm:p-5"
              style={{
                backgroundImage:
                  "linear-gradient(145deg in oklch, var(--bg-surface-2), var(--bg-surface-3))",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-accent">
                  v_
                </span>
                <span className="font-mono text-xs tabular-nums text-muted">
                  {periodLabel}
                </span>
              </div>
              <div className="flex items-center justify-center">
                <BrandMonogram className="size-11" />
              </div>
              <p className="truncate font-mono text-xs text-foreground-secondary">
                {activity.role} · {activity.organization}
              </p>
            </div>
          )}
        </SurfaceInset>

        {copyColumn}
      </div>
    </Surface>
  );
}
