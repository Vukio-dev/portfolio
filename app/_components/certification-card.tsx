import { Badge } from "@/components/ui/badge";
import { Surface } from "@/components/ui/surface";
import type { Certification, CertificationCategory } from "@/domain/portfolio";

export const CERTIFICATION_CATEGORY_LABELS: Record<
  CertificationCategory,
  string
> = {
  language: "Idioma",
  course: "Curso",
  technical: "Certificación técnica",
};

export interface CertificationCardProps {
  readonly certification: Certification;
}

export function CertificationCard({ certification }: CertificationCardProps) {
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
          <Badge tone="mono">
            {CERTIFICATION_CATEGORY_LABELS[certification.category]}
          </Badge>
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
      </div>
    </Surface>
  );
}
