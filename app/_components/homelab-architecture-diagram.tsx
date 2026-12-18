import type { Locale } from "@/domain/locale";
import { PORTFOLIO_UI_COPY } from "./portfolio-ui-copy";

export function HomelabArchitectureDiagram({
  locale = "es",
}: {
  readonly locale?: Locale;
} = {}) {
  const copy = PORTFOLIO_UI_COPY[locale].homelabDiagram;

  return (
    <svg
      role="img"
      aria-label={copy.ariaLabel}
      viewBox="0 0 398 174"
      fill="none"
      className="block h-auto w-full mix-blend-multiply dark:mix-blend-normal"
    >
      <g aria-hidden="true">
        <rect
          width="398"
          height="174"
          className="fill-white dark:fill-surface-2"
        />

        <rect
          x="10"
          y="40"
          width="108"
          height="52"
          rx="8"
          className="fill-brand-50 stroke-border-strong dark:fill-surface-3 dark:stroke-border-default"
          strokeWidth={1.5}
        />
        <text
          x="64"
          y="62"
          textAnchor="middle"
          className="fill-foreground font-mono text-[11px] font-medium"
        >
          deSEC · Router
        </text>
        <text
          x="64"
          y="78"
          textAnchor="middle"
          className="fill-muted font-mono text-[9.5px] font-normal"
        >
          DNS * · 80/443
        </text>

        <rect
          x="10"
          y="104"
          width="108"
          height="52"
          rx="8"
          className="fill-brand-50 stroke-border-strong dark:fill-surface-3 dark:stroke-border-default"
          strokeWidth={1.5}
        />
        <text
          x="64"
          y="126"
          textAnchor="middle"
          className="fill-foreground font-mono text-[11px] font-medium"
        >
          GitHub Actions
        </text>
        <text
          x="64"
          y="142"
          textAnchor="middle"
          className="fill-muted font-mono text-[9.5px] font-normal"
        >
          GHCR · charts
        </text>

        <path
          d="M118 66H134"
          className="stroke-border-strong"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <path
          d="M130 61.5L135 66L130 70.5"
          className="stroke-border-strong"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M118 130H134"
          className="stroke-accent"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <path
          d="M130 125.5L135 130L130 134.5"
          className="stroke-accent"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <rect
          x="138"
          y="10"
          width="250"
          height="154"
          rx="14"
          className="fill-accent-soft stroke-border-strong"
          strokeWidth={1.5}
        />
        <text
          x="148"
          y="29"
          textAnchor="start"
          className="fill-foreground font-mono text-[11px] font-medium"
        >
          Raspberry Pi 5 · K3s
        </text>
        <text
          x="378"
          y="29"
          textAnchor="end"
          className="fill-accent font-mono text-[9.5px] font-normal"
        >
          {copy.nodeSpecLabel}
        </text>

        <rect
          x="146"
          y="40"
          width="106"
          height="52"
          rx="6"
          className="fill-white stroke-border-strong dark:fill-surface-3 dark:stroke-border-default"
          strokeWidth={1.5}
        />
        <text
          x="199"
          y="62"
          textAnchor="middle"
          className="fill-foreground font-mono text-[11px] font-medium"
        >
          Traefik · TLS
        </text>
        <text
          x="199"
          y="78"
          textAnchor="middle"
          className="fill-muted font-mono text-[9.5px] font-normal"
        >
          lego · DDNS
        </text>

        <rect
          x="146"
          y="104"
          width="106"
          height="52"
          rx="6"
          className="fill-white stroke-border-strong dark:fill-surface-3 dark:stroke-border-default"
          strokeWidth={1.5}
        />
        <text
          x="199"
          y="126"
          textAnchor="middle"
          className="fill-foreground font-mono text-[11px] font-medium"
        >
          Argo CD
        </text>
        <text
          x="199"
          y="142"
          textAnchor="middle"
          className="fill-accent font-mono text-[9.5px] font-normal"
        >
          GitOps sync
        </text>

        <path
          d="M252 66H270"
          className="stroke-border-strong"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <path
          d="M266 61.5L271 66L266 70.5"
          className="stroke-border-strong"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M252 130H270"
          className="stroke-accent"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <path
          d="M266 125.5L271 130L266 134.5"
          className="stroke-accent"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <rect
          x="274"
          y="40"
          width="106"
          height="116"
          rx="6"
          className="fill-brand-50 stroke-border-strong dark:fill-surface-3"
          strokeWidth={1.5}
        />
        <text
          x="327"
          y="93"
          textAnchor="middle"
          className="fill-foreground font-mono text-[11.5px] font-medium"
        >
          Apps · Pods
        </text>
        <text
          x="327"
          y="109"
          textAnchor="middle"
          className="fill-accent font-mono text-[9.5px] font-normal"
        >
          {copy.wildcardDomainLabel}
        </text>
      </g>
    </svg>
  );
}
