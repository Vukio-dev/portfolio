import { SUPPORTED_LOCALES, type Locale } from "@/domain/locale";
import type {
  CertificationCategory,
  MilestoneCategory,
} from "@/domain/portfolio";

export const PORTFOLIO_SECTION_KEYS = [
  "projects",
  "activities",
  "trajectory",
  "certifications",
] as const;

export type PortfolioSectionKey = (typeof PORTFOLIO_SECTION_KEYS)[number];

export interface PortfolioSectionCopy {
  readonly id: string;
  readonly navLabel: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
}

export interface PortfolioUiCopy {
  readonly nav: {
    readonly ariaLabel: string;
    readonly openMenuLabel: string;
    readonly closeMenuLabel: string;
    readonly themeToggleLabel: string;
    readonly localeSwitcherLabel: string;
    readonly ctaLabel: string;
  };
  readonly hero: {
    readonly cvLabel: string;
    readonly technologiesLabel: string;
    readonly domainFocusTagline: string;
  };
  readonly sections: Readonly<
    Record<PortfolioSectionKey, PortfolioSectionCopy>
  >;
  readonly disclosure: {
    readonly viewAll: (total: number) => string;
    readonly showFeatured: string;
  };
  readonly cards: {
    readonly project: {
      readonly originPrefix: string;
      readonly repositoryLabel: string;
      readonly documentationLabel: string;
      readonly deploymentLabel: string;
      readonly resourceAriaLabel: (
        resourceLabel: string,
        projectTitle: string,
      ) => string;
    };
    readonly activity: {
      readonly milestonePrefix: string;
      readonly viewLabel: string;
      readonly viewAriaLabel: (activityTitle: string) => string;
    };
    readonly milestoneCategories: Readonly<Record<MilestoneCategory, string>>;
    readonly certification: {
      readonly categories: Readonly<Record<CertificationCategory, string>>;
      readonly milestonePrefix: string;
      readonly viewCertificateLabel: string;
      readonly viewCertificateAriaLabel: (certificationTitle: string) => string;
      readonly verifyCredentialLabel: string;
      readonly verifyCredentialAriaLabel: (certificationTitle: string) => string;
    };
  };
  readonly homelabDiagram: {
    readonly ariaLabel: string;
    readonly nodeSpecLabel: string;
    readonly wildcardDomainLabel: string;
  };
}

export const PORTFOLIO_UI_COPY: Readonly<Record<Locale, PortfolioUiCopy>> = {
  es: {
    nav: {
      ariaLabel: "Navegación principal",
      openMenuLabel: "Abrir menú",
      closeMenuLabel: "Cerrar menú",
      themeToggleLabel: "Alternar modo oscuro",
      localeSwitcherLabel: "Selector de idioma",
      ctaLabel: "Redes y contacto",
    },
    hero: {
      cvLabel: "Ver CV (PDF · EN)",
      technologiesLabel: "Tecnologías",
      domainFocusTagline: "Sistemas · Cloud-native · Software libre",
    },
    sections: {
      projects: {
        id: "proyectos",
        navLabel: "Proyectos",
        eyebrow: "01 · Proyectos",
        title: "Proyectos personales",
        description:
          "Aplicaciones multiplataforma, aplicaciones TUI, self-hosting de Kubernetes en Linux, entre otros proyectos personales.",
      },
      activities: {
        id: "actividades",
        navLabel: "Actividades",
        eyebrow: "02 · Actividades",
        title: "Actividades, talleres y eventos",
        description:
          "Congresos tecnológicos, talleres universitarios e iniciativas variadas.",
      },
      trajectory: {
        id: "trayectoria",
        navLabel: "Trayectoria",
        eyebrow: "03 · Trayectoria",
        title: "Trayectoria académica y profesional",
        description:
          "Etapas de formación universitaria, comunidad y experiencia profesional.",
      },
      certifications: {
        id: "certificaciones",
        navLabel: "Certificaciones",
        eyebrow: "04 · Certificaciones",
        title: "Certificaciones y acreditaciones",
        description:
          "Acreditaciones oficiales de idiomas, certificaciones técnicas y cursos reglados con diploma.",
      },
    },
    disclosure: {
      viewAll: (total) => `Ver todo (${total})`,
      showFeatured: "Mostrar destacados",
    },
    cards: {
      project: {
        originPrefix: "Origen:",
        repositoryLabel: "Repositorio",
        documentationLabel: "Documentación",
        deploymentLabel: "Despliegue",
        resourceAriaLabel: (resourceLabel, projectTitle) =>
          `${resourceLabel} de ${projectTitle}`,
      },
      activity: {
        milestonePrefix: "Hito:",
        viewLabel: "Ver actividad",
        viewAriaLabel: (activityTitle) => `Ver actividad: ${activityTitle}`,
      },
      milestoneCategories: {
        academic: "Formación académica",
        community: "Comunidad",
        experience: "Experiencia profesional",
      },
      certification: {
        categories: {
          language: "Idioma",
          course: "Curso",
          technical: "Certificación técnica",
        },
        milestonePrefix: "Hito:",
        viewCertificateLabel: "Ver certificado (PDF)",
        viewCertificateAriaLabel: (certificationTitle) =>
          `Ver certificado (PDF) de ${certificationTitle}`,
        verifyCredentialLabel: "Verificar credencial",
        verifyCredentialAriaLabel: (certificationTitle) =>
          `Verificar credencial de ${certificationTitle}`,
      },
    },
    homelabDiagram: {
      ariaLabel:
        "Arquitectura del homelab K3s en Raspberry Pi 5: entrada pública por deSEC DNS y router hacia Traefik con TLS automático (lego y DDNS), y despliegue GitOps desde GitHub Actions y GHCR con Argo CD hacia los pods",
      nodeSpecLabel: "1 nodo · NVMe",
      wildcardDomainLabel: "*.dominio",
    },
  },
  en: {
    nav: {
      ariaLabel: "Main navigation",
      openMenuLabel: "Open menu",
      closeMenuLabel: "Close menu",
      themeToggleLabel: "Toggle dark mode",
      localeSwitcherLabel: "Language switcher",
      ctaLabel: "Socials & contact",
    },
    hero: {
      cvLabel: "View CV (PDF)",
      technologiesLabel: "Technologies",
      domainFocusTagline: "Systems · Cloud-native · Open source",
    },
    sections: {
      projects: {
        id: "projects",
        navLabel: "Projects",
        eyebrow: "01 · Projects",
        title: "Personal projects",
        description:
          "Cross-platform applications, TUI tools, bare-metal Kubernetes self-hosting on Linux, and other personal engineering projects.",
      },
      activities: {
        id: "activities",
        navLabel: "Activities",
        eyebrow: "02 · Activities",
        title: "Activities, workshops & events",
        description:
          "Tech conferences, university workshops, and community initiatives.",
      },
      trajectory: {
        id: "trajectory",
        navLabel: "Trajectory",
        eyebrow: "03 · Trajectory",
        title: "Academic & professional trajectory",
        description:
          "Stages across university education, open-source community leadership, and professional experience.",
      },
      certifications: {
        id: "certifications",
        navLabel: "Certifications",
        eyebrow: "04 · Certifications",
        title: "Certifications & accreditations",
        description:
          "Official language accreditations, technical certifications, and structured diploma courses.",
      },
    },
    disclosure: {
      viewAll: (total) => `View all (${total})`,
      showFeatured: "Show featured",
    },
    cards: {
      project: {
        originPrefix: "Origin:",
        repositoryLabel: "Repository",
        documentationLabel: "Documentation",
        deploymentLabel: "Deployment",
        resourceAriaLabel: (resourceLabel, projectTitle) =>
          `${resourceLabel} for ${projectTitle}`,
      },
      activity: {
        milestonePrefix: "Milestone:",
        viewLabel: "View activity",
        viewAriaLabel: (activityTitle) => `View activity: ${activityTitle}`,
      },
      milestoneCategories: {
        academic: "Academic education",
        community: "Community",
        experience: "Professional experience",
      },
      certification: {
        categories: {
          language: "Language",
          course: "Course",
          technical: "Technical certification",
        },
        milestonePrefix: "Milestone:",
        viewCertificateLabel: "View certificate (PDF)",
        viewCertificateAriaLabel: (certificationTitle) =>
          `View certificate (PDF) for ${certificationTitle}`,
        verifyCredentialLabel: "Verify credential",
        verifyCredentialAriaLabel: (certificationTitle) =>
          `Verify credential for ${certificationTitle}`,
      },
    },
    homelabDiagram: {
      ariaLabel:
        "K3s homelab architecture on Raspberry Pi 5: public ingress via deSEC DNS and router into Traefik with automatic TLS (lego and DDNS), and GitOps deployment from GitHub Actions and GHCR with Argo CD to the pods",
      nodeSpecLabel: "1 node · NVMe",
      wildcardDomainLabel: "*.domain",
    },
  },
};

export function buildLocaleSwitchHref(
  targetLocale: Locale,
  rawHash: string,
): string {
  const slug = rawHash.startsWith("#") ? rawHash.slice(1) : rawHash;
  if (!slug) {
    return `/${targetLocale}`;
  }

  for (const key of PORTFOLIO_SECTION_KEYS) {
    const matchesAnyLocale = SUPPORTED_LOCALES.some(
      (locale) => PORTFOLIO_UI_COPY[locale].sections[key].id === slug,
    );
    if (matchesAnyLocale) {
      return `/${targetLocale}#${PORTFOLIO_UI_COPY[targetLocale].sections[key].id}`;
    }
  }

  return `/${targetLocale}`;
}
