import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Surface } from "@/components/ui/surface";
import type { Locale } from "@/domain/locale";
import type {
  Certification,
  CertificationCategory,
  Milestone,
  Technology,
  TechnologyId,
} from "@/domain/portfolio";
import { PORTFOLIO_UI_COPY } from "./portfolio-ui-copy";

export const CERTIFICATION_CATEGORY_LABELS: Readonly<
  Record<CertificationCategory, string>
> = PORTFOLIO_UI_COPY.es.cards.certification.categories;

export interface CertificationCardProps {
  readonly certification: Certification;
  readonly technologyById: ReadonlyMap<TechnologyId, Technology>;
  readonly linkedMilestone?: Milestone;
  readonly locale?: Locale;
}

export function CertificationCard({
  certification,
  technologyById,
  linkedMilestone,
  locale = "es",
}: CertificationCardProps) {
  const copy = PORTFOLIO_UI_COPY[locale].cards.certification;
  const technologyIds = certification.technologyIds ?? [];
  const hasProofLinks =
    Boolean(certification.documentSrc) || Boolean(certification.credentialUrl);
  const hasFooter = technologyIds.length > 0 || hasProofLinks;

  return (
    <Surface
      as="article"
      elevation={1}
      radius={28}
      padding={20}
      className="flex flex-col justify-between gap-5"
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="mono">{copy.categories[certification.category]}</Badge>
          <span className="font-mono text-xs tabular-nums text-muted">
            {certification.issuedDate}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <h3
            className="font-sans font-medium text-foreground"
            style={{ fontSize: "var(--text-h3)", lineHeight: 1.25 }}
          >
            {certification.title}
          </h3>
          <p className="font-mono text-xs text-foreground-secondary">
            {certification.issuer}
          </p>
        </div>

        <p
          className="whitespace-pre-line text-sm text-foreground-secondary"
          style={{ lineHeight: 1.6 }}
        >
          {certification.summary}
        </p>

        {linkedMilestone ? (
          <p className="font-mono text-xs text-muted">
            {copy.milestonePrefix} {linkedMilestone.title}
          </p>
        ) : null}
      </div>

      {hasFooter ? (
        <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
          {technologyIds.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {technologyIds.map((techId) => {
                const tech = technologyById.get(techId);
                return <Badge key={techId}>{tech ? tech.name : techId}</Badge>;
              })}
            </div>
          ) : null}

          {hasProofLinks ? (
            <div className="flex flex-wrap items-center gap-2">
              {certification.documentSrc ? (
                <Button
                  variant="secondary"
                  href={certification.documentSrc}
                  aria-label={copy.viewCertificateAriaLabel(certification.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 text-xs"
                >
                  {copy.viewCertificateLabel}
                </Button>
              ) : null}

              {certification.credentialUrl ? (
                <Button
                  variant="secondary"
                  href={certification.credentialUrl}
                  aria-label={copy.verifyCredentialAriaLabel(certification.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 text-xs"
                >
                  {copy.verifyCredentialLabel}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </Surface>
  );
}
