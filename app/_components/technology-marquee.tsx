import { Badge } from "@/components/ui/badge";
import type { Technology } from "@/domain/portfolio";

export function TechnologyMarquee({
  technologies,
  ariaLabel = "Tecnologías",
}: {
  readonly technologies: readonly Technology[];
  readonly ariaLabel?: string;
}) {
  return (
    <div className="carousel-fade overflow-hidden py-1">
      <div className="carousel-track flex w-max items-center">
        <div className="flex shrink-0 items-center gap-2 pr-2">
          <ul
            aria-label={ariaLabel}
            className="flex shrink-0 items-center gap-2"
          >
            {technologies.map((tech) => (
              <li key={tech.id} className="shrink-0">
                <Badge>{tech.name}</Badge>
              </li>
            ))}
          </ul>
          {technologies.map((tech) => (
            <Badge
              key={`${tech.id}-repeat`}
              aria-hidden="true"
              className="shrink-0"
            >
              {tech.name}
            </Badge>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="flex shrink-0 items-center gap-2 pr-2"
        >
          {technologies.map((tech) => (
            <Badge key={`${tech.id}-clone-a`} className="shrink-0">
              {tech.name}
            </Badge>
          ))}
          {technologies.map((tech) => (
            <Badge key={`${tech.id}-clone-b`} className="shrink-0">
              {tech.name}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
