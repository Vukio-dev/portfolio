export function ClusterTopologyDiagram({ alt }: { alt: string }) {
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox="0 0 440 112"
      fill="none"
      className="block h-auto w-full mix-blend-multiply dark:mix-blend-normal"
    >
      <g aria-hidden="true">
        <rect
          width="440"
          height="112"
          className="fill-white dark:fill-surface-2"
        />
        <rect
          x="16"
          y="30"
          width="112"
          height="52"
          rx="8"
          className="fill-brand-100 stroke-border-strong dark:fill-surface-3"
          strokeWidth={1.75}
        />
        <text
          x="72"
          y="53"
          textAnchor="middle"
          className="fill-foreground font-mono text-[11px] font-semibold"
        >
          Cilium eBPF
        </text>
        <text
          x="72"
          y="70"
          textAnchor="middle"
          className="fill-accent font-mono text-[9.5px] font-medium"
        >
          Ingress · L4/L7
        </text>

        <path
          d="M128 56H164"
          className="stroke-accent"
          strokeWidth={1.75}
          strokeLinecap="round"
        />
        <path
          d="M159 51.5L164.5 56L159 60.5"
          className="stroke-accent"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <rect
          x="166"
          y="24"
          width="116"
          height="64"
          rx="8"
          className="fill-brand-200 stroke-border-strong dark:fill-accent-soft"
          strokeWidth={1.75}
        />
        <text
          x="224"
          y="51"
          textAnchor="middle"
          className="fill-foreground font-mono text-[11px] font-semibold"
        >
          Plano Talos OS
        </text>
        <text
          x="224"
          y="69"
          textAnchor="middle"
          className="fill-accent font-mono text-[9.5px] font-medium"
        >
          3 nodos K8s API
        </text>

        <path
          d="M282 56H316"
          className="stroke-accent"
          strokeWidth={1.75}
          strokeLinecap="round"
        />
        <path
          d="M311 51.5L316.5 56L311 60.5"
          className="stroke-accent"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <rect
          x="318"
          y="30"
          width="106"
          height="52"
          rx="8"
          className="fill-brand-100 stroke-border-strong dark:fill-surface-3"
          strokeWidth={1.75}
        />
        <text
          x="371"
          y="53"
          textAnchor="middle"
          className="fill-foreground font-mono text-[11px] font-semibold"
        >
          Reconciliación
        </text>
        <text
          x="371"
          y="70"
          textAnchor="middle"
          className="fill-accent font-mono text-[9.5px] font-medium"
        >
          GitOps · Flux
        </text>
      </g>
    </svg>
  );
}
