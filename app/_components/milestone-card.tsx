import { Surface } from "@/components/ui/surface";
import type { Locale } from "@/domain/locale";
import {
  formatPeriod,
  type Milestone,
  type MilestoneCategory,
} from "@/domain/portfolio";
import { PORTFOLIO_UI_COPY } from "./portfolio-ui-copy";

export const MILESTONE_CATEGORY_LABELS: Readonly<
  Record<MilestoneCategory, string>
> = PORTFOLIO_UI_COPY.es.cards.milestoneCategories;

export interface MilestoneCardProps {
  readonly milestone: Milestone;
  readonly locale?: Locale;
}

export function MilestoneCard({
  milestone,
  locale = "es",
}: MilestoneCardProps) {
  const periodLabel = formatPeriod(milestone.startDate, milestone.endDate);
  const categoryLabel =
    PORTFOLIO_UI_COPY[locale].cards.milestoneCategories[milestone.category];

  return (
    <Surface
      as="article"
      elevation={1}
      radius={28}
      padding={20}
      className="flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted">{categoryLabel}</span>
        <span className="font-mono text-xs tabular-nums text-muted">
          {periodLabel}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h3
          className="font-sans font-medium text-foreground"
          style={{ fontSize: "var(--text-h3)", lineHeight: 1.25 }}
        >
          {milestone.title}
        </h3>
        <p className="font-mono text-xs text-foreground-secondary">
          {milestone.organization}
        </p>
      </div>

      <p
        className="max-w-3xl text-sm text-foreground-secondary"
        style={{ lineHeight: 1.6 }}
      >
        {milestone.summary}
      </p>
    </Surface>
  );
}
