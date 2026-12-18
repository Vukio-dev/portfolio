import { describe, expect, test } from "vitest";
import * as portfolioModule from "./portfolio";
import {
  CERTIFICATION_CATEGORIES,
  createPortfolio,
  createPortfolioFromCsv,
  createPortfoliosFromCsv,
  formatPeriod,
  type Portfolio,
  type PortfolioCsvInput,
} from "./portfolio";

const VALID_PORTFOLIO_INPUT: Portfolio = {
  vukio: {
    fullName: "Darío Martínez Kostyuk",
    alias: "Vukio",
    domain: "vukio.dev",
    headline: "Ingeniería de sistemas, Kubernetes, Rust y Linux autoalojado",
    bio: "Estudiante de Ingeniería Informática enfocado en aplicaciones multiplataforma en Rust, autoalojamiento bare-metal con Kubernetes y desarrollo cloud-native.",
    location: "Córdoba, España",
    cvUrl: "/darioMartinezKostyukCV.pdf",
    portraitSrc: "/dario-asl.jpg",
    portraitAlt: "Retrato de Darío Martínez Kostyuk en el Aula de Software Libre",
  },
  technologies: [
    { id: "rust", name: "Rust" },
    { id: "kubernetes", name: "Kubernetes" },
    { id: "talos-linux", name: "Talos Linux" },
  ],
  trajectory: {
    milestones: [
      {
        id: "aula-software-libre",
        title: "Coordinación de infraestructura y talleres",
        organization: "Aula de Software Libre · UCO",
        category: "community",
        startDate: "09-2023",
        endDate: "ongoing",
        summary:
          "Despliegue declarativo de servicios libres para la comunidad universitaria.",
        featured: true,
      },
    ],
  },
  activities: [
    {
      id: "talleres-asl",
      title: "Talleres prácticos de Linux y autoalojamiento",
      role: "Coordinador",
      organization: "Aula de Software Libre · UCO",
      startDate: "09-2023",
      endDate: "ongoing",
      summary:
        "Organización de sesiones formativas sobre Linux, contenedores y servicios libres.",
      imageSrc: "/dario-asl.jpg",
      imageAlt: "Darío Martínez Kostyuk en el Aula de Software Libre",
      url: "https://www.uco.es/aulasoftwarelibre",
      milestoneId: "aula-software-libre",
      technologyIds: ["kubernetes", "talos-linux"],
      featured: true,
    },
    {
      id: "salmorejotech-2026",
      title: "SalmorejoTech 2026",
      role: "Coordinador general",
      organization: "SalmorejoTech",
      startDate: "2026",
      summary:
        "Dirección general, planificación estratégica y coordinación de equipos del congreso.",
      url: "https://salmorejo.tech/2026",
      featured: false,
    },
  ],
  projects: [
    {
      id: "vukio-homelab",
      title: "Clúster Kubernetes bare-metal",
      summary:
        "Infraestructura autoalojada sobre Talos Linux gestionada mediante GitOps.",
      status: "self-hosted",
      startDate: "2024",
      endDate: "ongoing",
      technologyIds: ["kubernetes", "talos-linux"],
      milestoneId: "aula-software-libre",
      links: {
        repositoryUrl: "https://github.com/Vukio-dev/vukio-homelab",
        documentationUrl: "https://docs.vukio.dev/homelab",
        deploymentUrl: "https://status.vukio.dev",
      },
      featured: true,
    },
    {
      id: "ferrum-ctl",
      title: "ferrum-ctl",
      summary: "Utilidad CLI en Rust para inspección rápida de nodos Linux.",
      status: "open-source",
      startDate: "2025",
      technologyIds: ["rust"],
      links: {
        repositoryUrl: "https://github.com/Vukio-dev/ferrum-ctl",
      },
      featured: true,
    },
  ],
  certifications: [
    {
      id: "aptis-esol-c1",
      title: "Aptis ESOL International — Nivel C1",
      issuer: "British Council",
      category: "language",
      issuedDate: "11-12-2026",
      summary:
        "Acreditación oficial British Council Aptis Level 2 Certificate in ESOL International (MCER/CEFR C1). Puntuación global 177/200.",
      featured: true,
    },
  ],
};

describe("Portfolio domain validator/constructor (Seam 2)", () => {
  test("retires Specialty exports and creates an immutable Portfolio with full Vukio curriculum metadata and zero personal social channels", () => {
    expect("MIN_SPECIALTY_COUNT" in portfolioModule).toBe(false);
    expect("MAX_SPECIALTY_COUNT" in portfolioModule).toBe(false);

    const result = createPortfolio(VALID_PORTFOLIO_INPUT);

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect("specialties" in result.portfolio).toBe(false);
    expect(result.portfolio.vukio.fullName).toBe("Darío Martínez Kostyuk");
    expect(result.portfolio.vukio.alias).toBe("Vukio");
    expect(result.portfolio.vukio.location).toBe("Córdoba, España");
    expect(result.portfolio.vukio.cvUrl).toBe("/darioMartinezKostyukCV.pdf");
    expect(result.portfolio.vukio.portraitSrc).toBe("/dario-asl.jpg");
    expect(Object.keys(result.portfolio.vukio).sort()).toEqual([
      "alias",
      "bio",
      "cvUrl",
      "domain",
      "fullName",
      "headline",
      "location",
      "portraitAlt",
      "portraitSrc",
    ]);

    expect(result.portfolio.projects).toHaveLength(2);
    expect(result.portfolio.projects[0]?.milestoneId).toBe(
      "aula-software-libre",
    );
    expect(result.portfolio.projects[1]?.milestoneId).toBeUndefined();

    expect(Object.isFrozen(result.portfolio)).toBe(true);
    expect(Object.isFrozen(result.portfolio.vukio)).toBe(true);
    expect(Object.isFrozen(result.portfolio.projects)).toBe(true);
    expect(Object.isFrozen(result.portfolio.projects[0])).toBe(true);
  });

  test("validates Vukio required curriculum fields, root-relative or direct HTTP(S) cvUrl and portraitSrc, and rejects Linktree cvUrl", () => {
    const directCvResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      vukio: {
        ...VALID_PORTFOLIO_INPUT.vukio,
        cvUrl: "https://vukio.dev/darioMartinezKostyukCV.pdf",
      },
    });
    expect(directCvResult.ok).toBe(true);

    for (const field of [
      "fullName",
      "alias",
      "domain",
      "headline",
      "bio",
      "location",
      "cvUrl",
      "portraitSrc",
      "portraitAlt",
    ] as const) {
      const blankResult = createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        vukio: {
          ...VALID_PORTFOLIO_INPUT.vukio,
          [field]: "   ",
        },
      });
      expect(blankResult.ok).toBe(false);
    }

    for (const invalidCvUrl of [
      "darioMartinezKostyukCV.pdf",
      "//evil.example/cv.pdf",
      "javascript:alert(1)",
      "mailto:dario@example.com",
      "https://linktree.vukio.dev/cv",
      "https://linktr.ee/vukio",
    ]) {
      const invalidCvResult = createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        vukio: {
          ...VALID_PORTFOLIO_INPUT.vukio,
          cvUrl: invalidCvUrl,
        },
      });
      expect(invalidCvResult.ok).toBe(false);
    }

    for (const invalidPortraitSrc of [
      "dario-asl.jpg",
      "//evil.example/portrait.jpg",
      "javascript:alert(1)",
      "https://linktree.vukio.dev/portrait.jpg",
    ]) {
      const invalidPortraitResult = createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        vukio: {
          ...VALID_PORTFOLIO_INPUT.vukio,
          portraitSrc: invalidPortraitSrc,
        },
      });
      expect(invalidPortraitResult.ok).toBe(false);
    }
  });

  test("rejects a Project referencing a dangling Technology id or missing Technologies", () => {
    const danglingTechResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      projects: [
        {
          ...VALID_PORTFOLIO_INPUT.projects[1]!,
          technologyIds: ["rust", "zig"],
        },
      ],
    });

    expect(danglingTechResult.ok).toBe(false);
    if (!danglingTechResult.ok) {
      expect(
        danglingTechResult.errors.some(
          (err) => err.includes("ferrum-ctl") && err.includes("zig"),
        ),
      ).toBe(true);
    }

    const emptyTechResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      projects: [
        {
          ...VALID_PORTFOLIO_INPUT.projects[1]!,
          technologyIds: [],
        },
      ],
    });

    expect(emptyTechResult.ok).toBe(false);
  });

  test("rejects a Project referencing a dangling Milestone id", () => {
    const result = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      projects: [
        {
          ...VALID_PORTFOLIO_INPUT.projects[0]!,
          milestoneId: "non-existent-milestone",
        },
      ],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(
        result.errors.some(
          (err) =>
            err.includes("vukio-homelab") &&
            err.includes("non-existent-milestone"),
        ),
      ).toBe(true);
    }
  });

  test("rejects Project resource links that route through linktree.vukio.dev or invalid URLs", () => {
    const linktreeRedirectResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      projects: [
        {
          ...VALID_PORTFOLIO_INPUT.projects[0]!,
          links: {
            repositoryUrl: "https://linktree.vukio.dev/homelab",
          },
        },
      ],
    });

    expect(linktreeRedirectResult.ok).toBe(false);
    if (!linktreeRedirectResult.ok) {
      expect(
        linktreeRedirectResult.errors.some((err) =>
          err.includes("linktree.vukio.dev"),
        ),
      ).toBe(true);
    }

    const malformedUrlResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      projects: [
        {
          ...VALID_PORTFOLIO_INPUT.projects[1]!,
          links: {
            documentationUrl: "javascript:alert(1)",
          },
        },
      ],
    });

    expect(malformedUrlResult.ok).toBe(false);
  });

  test("rejects empty required strings on Project summary and optional Project diagram", () => {
    const emptyProjectSummaryResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      projects: [
        {
          ...VALID_PORTFOLIO_INPUT.projects[0]!,
          summary: "  ",
        },
      ],
    });
    expect(emptyProjectSummaryResult.ok).toBe(false);

    const emptyDiagramAltResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      projects: [
        {
          ...VALID_PORTFOLIO_INPUT.projects[0]!,
          diagram: {
            alt: "   ",
            caption: "Topología válida.",
          },
        },
      ],
    });
    expect(emptyDiagramAltResult.ok).toBe(false);

    const emptyDiagramCaptionResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      projects: [
        {
          ...VALID_PORTFOLIO_INPUT.projects[0]!,
          diagram: {
            alt: "Diagrama de red",
            caption: "",
          },
        },
      ],
    });
    expect(emptyDiagramCaptionResult.ok).toBe(false);
  });

  test("validates Activity required fields, paired imageSrc + imageAlt, direct non-Linktree url, and optional Milestone and Technology references", () => {
    const validResult = createPortfolio(VALID_PORTFOLIO_INPUT);
    expect(validResult.ok).toBe(true);
    if (validResult.ok) {
      expect(validResult.portfolio.activities).toHaveLength(2);
      expect(Object.isFrozen(validResult.portfolio.activities)).toBe(true);
      expect(Object.isFrozen(validResult.portfolio.activities[0])).toBe(true);
      expect(
        Object.isFrozen(validResult.portfolio.activities[0]?.technologyIds),
      ).toBe(true);
      expect(
        validResult.portfolio.activities[1]?.technologyIds,
      ).toBeUndefined();
      expect(validResult.portfolio.activities[1]?.imageSrc).toBeUndefined();
    }

    const emptyTechArrayResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      activities: [
        VALID_PORTFOLIO_INPUT.activities[0]!,
        {
          ...VALID_PORTFOLIO_INPUT.activities[1]!,
          technologyIds: [],
        },
      ],
    });
    expect(emptyTechArrayResult.ok).toBe(true);

    for (const field of [
      "id",
      "title",
      "role",
      "organization",
      "summary",
    ] as const) {
      const blankFieldResult = createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        activities: [
          {
            ...VALID_PORTFOLIO_INPUT.activities[0]!,
            [field]: "   ",
          },
        ],
      });
      expect(blankFieldResult.ok).toBe(false);
    }

    const duplicateActivityResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      activities: [
        VALID_PORTFOLIO_INPUT.activities[0]!,
        {
          ...VALID_PORTFOLIO_INPUT.activities[1]!,
          id: "talleres-asl",
        },
      ],
    });
    expect(duplicateActivityResult.ok).toBe(false);

    const missingAltResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      activities: [
        {
          ...VALID_PORTFOLIO_INPUT.activities[0]!,
          imageSrc: "/dario-asl.jpg",
          imageAlt: undefined,
        },
      ],
    });
    expect(missingAltResult.ok).toBe(false);

    const blankAltResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      activities: [
        {
          ...VALID_PORTFOLIO_INPUT.activities[0]!,
          imageSrc: "/dario-asl.jpg",
          imageAlt: "   ",
        },
      ],
    });
    expect(blankAltResult.ok).toBe(false);

    const orphanAltResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      activities: [
        {
          ...VALID_PORTFOLIO_INPUT.activities[1]!,
          imageSrc: undefined,
          imageAlt: "Texto alternativo sin imagen",
        },
      ],
    });
    expect(orphanAltResult.ok).toBe(false);

    const emptyOrphanAltResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      activities: [
        {
          ...VALID_PORTFOLIO_INPUT.activities[1]!,
          imageSrc: undefined,
          imageAlt: "",
        },
      ],
    });
    expect(emptyOrphanAltResult.ok).toBe(false);

    for (const invalidImageSrc of [
      "   ",
      "dario-asl.jpg",
      "//evil.example/photo.jpg",
      "https://linktree.vukio.dev/photo.jpg",
    ]) {
      const invalidImageResult = createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        activities: [
          {
            ...VALID_PORTFOLIO_INPUT.activities[0]!,
            imageSrc: invalidImageSrc,
            imageAlt: "Descripción válida",
          },
        ],
      });
      expect(invalidImageResult.ok).toBe(false);
    }

    for (const invalidUrl of [
      "",
      "javascript:alert(1)",
      "https://linktree.vukio.dev/salmorejo",
      "https://linktr.ee/salmorejo",
    ]) {
      const invalidUrlResult = createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        activities: [
          {
            ...VALID_PORTFOLIO_INPUT.activities[0]!,
            url: invalidUrl,
          },
        ],
      });
      expect(invalidUrlResult.ok).toBe(false);
    }

    const danglingMilestoneResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      activities: [
        {
          ...VALID_PORTFOLIO_INPUT.activities[0]!,
          milestoneId: "unknown-milestone",
        },
      ],
    });
    expect(danglingMilestoneResult.ok).toBe(false);
    if (!danglingMilestoneResult.ok) {
      expect(
        danglingMilestoneResult.errors.some(
          (err) =>
            err.includes("talleres-asl") && err.includes("unknown-milestone"),
        ),
      ).toBe(true);
    }

    const danglingTechResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      activities: [
        {
          ...VALID_PORTFOLIO_INPUT.activities[0]!,
          technologyIds: ["rust", "ansible"],
        },
      ],
    });
    expect(danglingTechResult.ok).toBe(false);
    if (!danglingTechResult.ok) {
      expect(
        danglingTechResult.errors.some(
          (err) => err.includes("talleres-asl") && err.includes("ansible"),
        ),
      ).toBe(true);
    }
  });

  test("formats Spanish display periods for single-point dates, ongoing spans, and closed ISO ranges", () => {
    expect(formatPeriod("2026")).toBe("2026");
    expect(formatPeriod("09-2023", "ongoing")).toBe("09-2023 — presente");
    expect(formatPeriod("09-2024", "06-2025")).toBe("09-2024 — 06-2025");
  });

  test("enforces Milestone categories, required organization, coherent calendar bounds, and reverse-chronological ordering across Projects, Activities, and Trajectory Milestones", () => {
    const validReverseChronology = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      trajectory: {
        milestones: [
          {
            id: "aula-software-libre",
            title: "Coordinación de infraestructura y talleres",
            organization: "Aula de Software Libre · UCO",
            category: "community",
            startDate: "09-2023",
            endDate: "ongoing",
            summary: "Despliegue declarativo de servicios libres.",
            featured: true,
          },
          {
            id: "systems-lab-ongoing",
            title: "Investigación en sistemas distribuidos",
            organization: "Laboratorio de Sistemas",
            category: "experience",
            startDate: "09-2024",
            endDate: "ongoing",
            summary: "Operación de nodos bare-metal.",
            featured: true,
          },
          {
            id: "uco-cs",
            title: "Grado en Ingeniería Informática",
            organization: "Universidad de Córdoba (UCO)",
            category: "academic",
            startDate: "09-2021",
            endDate: "06-2025",
            summary: "Arquitectura de computadores y sistemas operativos.",
            featured: true,
          },
          {
            id: "summer-sprint",
            title: "Estancia técnica intensiva",
            organization: "Centro de Cálculo",
            category: "experience",
            startDate: "01-06-2025",
            endDate: "30-06-2025",
            summary: "Automatización de redes en Linux.",
            featured: false,
          },
          {
            id: "leap-workshop-stage",
            title: "Seminario de invierno",
            organization: "UCO",
            category: "academic",
            startDate: "29-02-2024",
            summary: "Jornada intensiva en año bisiesto.",
            featured: false,
          },
        ],
      },
    });
    expect(validReverseChronology.ok).toBe(true);

    const missingOrganizationResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      trajectory: {
        milestones: [
          {
            ...VALID_PORTFOLIO_INPUT.trajectory.milestones[0]!,
            organization: "   ",
          },
        ],
      },
    });
    expect(missingOrganizationResult.ok).toBe(false);

    for (const badDate of ["", "   ", "29-02-2025", "31-04-2025", "2024 — presente"]) {
      expect(
        createPortfolio({
          ...VALID_PORTFOLIO_INPUT,
          projects: [
            {
              ...VALID_PORTFOLIO_INPUT.projects[0]!,
              startDate: badDate,
            },
          ],
        }).ok,
      ).toBe(false);

      expect(
        createPortfolio({
          ...VALID_PORTFOLIO_INPUT,
          activities: [
            {
              ...VALID_PORTFOLIO_INPUT.activities[0]!,
              endDate: badDate,
            },
          ],
        }).ok,
      ).toBe(false);
    }

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        trajectory: {
          milestones: [
            {
              ...VALID_PORTFOLIO_INPUT.trajectory.milestones[0]!,
              startDate: "06-2025",
              endDate: "09-2021",
            },
          ],
        },
      }).ok,
    ).toBe(false);

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        projects: [
          VALID_PORTFOLIO_INPUT.projects[1]!,
          VALID_PORTFOLIO_INPUT.projects[0]!,
        ],
      }).ok,
    ).toBe(false);

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        activities: [
          VALID_PORTFOLIO_INPUT.activities[1]!,
          VALID_PORTFOLIO_INPUT.activities[0]!,
        ],
      }).ok,
    ).toBe(false);

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        trajectory: {
          milestones: [
            {
              id: "aula-software-libre",
              title: "Rol comunitario más reciente",
              organization: "Aula de Software Libre · UCO",
              category: "community",
              startDate: "01-2024",
              endDate: "ongoing",
              summary: "Coordinación general.",
              featured: true,
            },
            {
              id: "older-ongoing",
              title: "Rol comunitario anterior",
              organization: "Aula de Software Libre · UCO",
              category: "community",
              startDate: "10-2022",
              endDate: "ongoing",
              summary: "Coordinación inicial.",
              featured: true,
            },
          ],
        },
      }).ok,
    ).toBe(false);

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        trajectory: {
          milestones: [
            {
              id: "same-end-newer-start",
              title: "Etapa cerrada más reciente",
              organization: "Laboratorio",
              category: "experience",
              startDate: "06-2025",
              endDate: "06-2025",
              summary: "Estancia de cierre coincidente.",
              featured: true,
            },
            {
              id: "aula-software-libre",
              title: "Etapa cerrada antigua",
              organization: "UCO",
              category: "academic",
              startDate: "09-2021",
              endDate: "06-2025",
              summary: "Etapa de cuatro cursos.",
              featured: true,
            },
          ],
        },
      }).ok,
    ).toBe(false);

    // Explicit closing endDate ("2026" -> 31-12-2026) precedes single-point "20-11-2026",
    // which precedes single-point coarse year "2026" (01-01-2026).
    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        activities: [
          {
            id: "closed-year-2026",
            title: "Ciclo anual 2026",
            role: "Organizador",
            organization: "ASL",
            startDate: "01-2026",
            endDate: "2026",
            summary: "Ciclo con cierre anual explícito.",
            featured: true,
          },
          {
            id: "talk-2026-11-20",
            title: "Ponencia de noviembre",
            role: "Ponente",
            organization: "ASL",
            startDate: "20-11-2026",
            summary: "Sesión con fecha puntual específica.",
            featured: true,
          },
          {
            id: "edition-2026",
            title: "Edición 2026",
            role: "Coordinador",
            organization: "SalmorejoTech",
            startDate: "2026",
            summary: "Edición puntual con año grueso.",
            featured: true,
          },
        ],
      }).ok,
    ).toBe(true);

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        activities: [
          {
            id: "edition-2026",
            title: "Edición 2026",
            role: "Coordinador",
            organization: "SalmorejoTech",
            startDate: "2026",
            summary: "Edición puntual con año grueso.",
            featured: true,
          },
          {
            id: "talk-2026-11-20",
            title: "Ponencia de noviembre",
            role: "Ponente",
            organization: "ASL",
            startDate: "20-11-2026",
            summary: "Sesión con fecha puntual específica.",
            featured: true,
          },
        ],
      }).ok,
    ).toBe(false);
  });

  test("parses five RFC 4180 CSV tables with quoted commas, escaped quotes, embedded newlines, CRLF/LF endings, header mapping, and pipe-separated Technology lists into an immutable Portfolio", () => {
    const result = createPortfolioFromCsv({
      profile: [
        "\uFEFFalias,fullName,domain,headline,bio,location,cvUrl,portraitSrc,portraitAlt",
        '"Vukio",Darío Martínez Kostyuk,vukio.dev,"Ingeniería, Rust y K8s","Desarrollo en ""Rust"" multiplataforma,\r\nautoalojamiento bare-metal y cloud.","Córdoba, España",/darioMartinezKostyukCV.pdf,/dario-asl.jpg,Retrato de Darío',
        "",
      ].join("\r\n"),
      technologies: "name,id\nRust,rust\nKubernetes,kubernetes\nLinux,linux\n\n",
      milestones: [
        "id,title,organization,category,startDate,endDate,summary,featured",
        'uco-cs,"Grado en Ingeniería Informática","Universidad de Córdoba (UCO)",academic,09-2023,ongoing,"Algoritmia, sistemas y redes.",true',
      ].join("\n"),
      activities: [
        "id,title,role,organization,startDate,endDate,summary,imageSrc,imageAlt,url,milestoneId,technologyIds,featured",
        'talleres-asl,Talleres de Linux,Coordinador,Aula de Software Libre,09-2023,ongoing,"Talleres de ""Linux"", contenedores\ny redes.",/dario-asl.jpg,Darío en el Aula,https://www.uco.es/aulasoftwarelibre,uco-cs,linux|kubernetes,true',
        "salmorejotech-2026,SalmorejoTech 2026,Coordinador general,SalmorejoTech,2026,,Coordinación integral del congreso.,,,https://salmorejo.tech/2026,,,false",
      ].join("\r\n"),
      projects: [
        "id,title,summary,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
        "k3s-homelab,K3s Homelab,Clúster bare-metal autoalojado.,self-hosted,2025,ongoing,kubernetes|linux,uco-cs,https://github.com/Vukio-dev/k3sAndRpiSetup,,,true",
        "zing,Zing,TUI en Rust para hilorama.,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,false",
      ].join("\n"),
      certifications: [
        "id,title,issuer,category,issuedDate,summary,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
        'aptis-esol-c1,"Aptis ESOL International — Nivel C1","British Council",language,11-12-2026,"Acreditación oficial C1, puntuación 177/200.",,,,,true',
      ].join("\n"),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(Object.isFrozen(result.portfolio)).toBe(true);
    expect(result.portfolio.vukio).toEqual({
      fullName: "Darío Martínez Kostyuk",
      alias: "Vukio",
      domain: "vukio.dev",
      headline: "Ingeniería, Rust y K8s",
      bio: 'Desarrollo en "Rust" multiplataforma,\r\nautoalojamiento bare-metal y cloud.',
      location: "Córdoba, España",
      cvUrl: "/darioMartinezKostyukCV.pdf",
      portraitSrc: "/dario-asl.jpg",
      portraitAlt: "Retrato de Darío",
    });

    expect(result.portfolio.technologies).toEqual([
      { id: "rust", name: "Rust" },
      { id: "kubernetes", name: "Kubernetes" },
      { id: "linux", name: "Linux" },
    ]);

    expect(result.portfolio.activities[0]).toMatchObject({
      id: "talleres-asl",
      endDate: "ongoing",
      summary: 'Talleres de "Linux", contenedores\ny redes.',
      imageSrc: "/dario-asl.jpg",
      imageAlt: "Darío en el Aula",
      milestoneId: "uco-cs",
      technologyIds: ["linux", "kubernetes"],
      featured: true,
    });
    expect(result.portfolio.activities[1]).toEqual({
      id: "salmorejotech-2026",
      title: "SalmorejoTech 2026",
      role: "Coordinador general",
      organization: "SalmorejoTech",
      startDate: "2026",
      endDate: undefined,
      summary: "Coordinación integral del congreso.",
      imageSrc: undefined,
      imageAlt: undefined,
      url: "https://salmorejo.tech/2026",
      milestoneId: undefined,
      technologyIds: [],
      featured: false,
    });

    expect(result.portfolio.projects[0]?.technologyIds).toEqual([
      "kubernetes",
      "linux",
    ]);
    expect(result.portfolio.projects[0]?.links).toEqual({
      repositoryUrl: "https://github.com/Vukio-dev/k3sAndRpiSetup",
      documentationUrl: undefined,
      deploymentUrl: undefined,
    });
    expect(result.portfolio.projects[1]?.featured).toBe(false);
    expect(result.portfolio.projects[1]?.milestoneId).toBeUndefined();
  });

  test("deterministically sorts unsorted CSV rows into reverse-chronological order across Projects, Activities, and Milestones while preserving CSV row order on ties", () => {
    const result = createPortfolioFromCsv({
      profile: [
        "fullName,alias,domain,headline,bio,location,cvUrl,portraitSrc,portraitAlt",
        "Darío Martínez Kostyuk,Vukio,vukio.dev,Titular,Biografía técnica.,Córdoba,/darioMartinezKostyukCV.pdf,/dario-asl.jpg,Retrato",
      ].join("\n"),
      technologies: "id,name\nrust,Rust\nlinux,Linux\n",
      milestones: [
        "id,title,organization,category,startDate,endDate,summary,featured",
        "closed-older,Etapa antigua,UCO,academic,09-2021,06-2023,Resumen 1.,false",
        "ongoing-first-tie,Grado Informática,UCO,academic,09-2023,ongoing,Resumen 2.,true",
        "closed-newer,Estancia verano,Laboratorio,experience,06-2024,09-2024,Resumen 3.,false",
        "ongoing-second-tie,Coordinador ASL,ASL,community,09-2023,ongoing,Resumen 4.,true",
      ].join("\n"),
      activities: [
        "id,title,role,organization,startDate,endDate,summary,imageSrc,imageAlt,url,milestoneId,technologyIds,featured",
        "secretaria-2025,Secretaría,Secretario,ASL,09-2024,06-2025,Gestión académica.,,,https://www.uco.es/aulasoftwarelibre,ongoing-second-tie,linux,false",
        "salmorejo-2026,SalmorejoTech 2026,Coordinador general,SalmorejoTech,2026,,Congreso tecnológico.,,,https://salmorejo.tech/2026,,,true",
        "charla-nov-2026,Charla de otoño,Ponente,ASL,20-11-2026,,Sesión puntual.,,,https://www.uco.es/aulasoftwarelibre,ongoing-second-tie,rust,true",
        "talleres-ongoing,Talleres Linux,Coordinador,ASL,09-2023,ongoing,Talleres prácticos.,/dario-asl.jpg,Foto ASL,https://www.uco.es/aulasoftwarelibre,ongoing-second-tie,linux,true",
      ].join("\n"),
      projects: [
        "id,title,summary,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
        "v-inder-2024,V-inder,App en Rust.,open-source,2024,,rust,,https://github.com/Vukio-dev/v_inder,,,true",
        "zing-2025-first,Zing,TUI en Rust.,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,true",
        "homelab-ongoing,K3s Homelab,Clúster bare-metal.,self-hosted,2025,ongoing,linux,,https://github.com/Vukio-dev/k3sAndRpiSetup,,,true",
        "cli-2025-second,Aux CLI,CLI auxiliar.,wip,2025,,rust,,https://github.com/Vukio-dev/aux-cli,,,false",
      ].join("\n"),
      certifications: [
        "id,title,issuer,category,issuedDate,summary,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
        "cert-2024,Curso Linux,UCO,course,2024,Curso completado.,,,,,false",
        "cert-2026-first,Aptis ESOL C1,British Council,language,11-12-2026,Nivel C1 oficial.,,,,,true",
        "cert-2025,Certificación Kubernetes,CNCF,technical,06-2025,Administración K8s.,,,,,true",
        "cert-2026-second,Diploma Rust,UCO,course,11-12-2026,Empate en fecha.,,,,,false",
      ].join("\n"),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.portfolio.trajectory.milestones.map((m) => m.id)).toEqual([
      "ongoing-first-tie",
      "ongoing-second-tie",
      "closed-newer",
      "closed-older",
    ]);
    expect(result.portfolio.activities.map((a) => a.id)).toEqual([
      "talleres-ongoing",
      "charla-nov-2026",
      "salmorejo-2026",
      "secretaria-2025",
    ]);
    expect(result.portfolio.projects.map((p) => p.id)).toEqual([
      "homelab-ongoing",
      "zing-2025-first",
      "cli-2025-second",
      "v-inder-2024",
    ]);
    expect(result.portfolio.certifications.map((c) => c.id)).toEqual([
      "cert-2026-first",
      "cert-2026-second",
      "cert-2025",
      "cert-2024",
    ]);
  });

  test("rejects malformed RFC 4180 CSV syntax, invalid headers, non-singleton profile rows, non-strict featured booleans, and empty pipe segments", () => {
    const validBase = {
      profile: [
        "fullName,alias,domain,headline,bio,location,cvUrl,portraitSrc,portraitAlt",
        "Darío Martínez Kostyuk,Vukio,vukio.dev,Titular,Biografía.,Córdoba,/darioMartinezKostyukCV.pdf,/dario-asl.jpg,Retrato",
      ].join("\n"),
      technologies: "id,name\nrust,Rust\n",
      milestones:
        "id,title,organization,category,startDate,endDate,summary,featured\nuco,Grado,UCO,academic,09-2023,ongoing,Resumen.,true\n",
      activities:
        "id,title,role,organization,startDate,endDate,summary,imageSrc,imageAlt,url,milestoneId,technologyIds,featured\n",
      projects:
        "id,title,summary,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured\nzing,Zing,TUI.,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,true\n",
      certifications:
        "id,title,issuer,category,issuedDate,summary,documentSrc,credentialUrl,milestoneId,technologyIds,featured\n",
    };

    expect(createPortfolioFromCsv(validBase).ok).toBe(true);

    // Zero data rows in profile.csv
    expect(
      createPortfolioFromCsv({
        ...validBase,
        profile:
          "fullName,alias,domain,headline,bio,location,cvUrl,portraitSrc,portraitAlt\n",
      }).ok,
    ).toBe(false);

    // Multiple data rows in profile.csv
    expect(
      createPortfolioFromCsv({
        ...validBase,
        profile: [
          "fullName,alias,domain,headline,bio,location,cvUrl,portraitSrc,portraitAlt",
          "Darío Martínez Kostyuk,Vukio,vukio.dev,Titular,Bio 1.,Córdoba,/cv.pdf,/p.jpg,Alt",
          "Otro Perfil,Otro,otro.dev,Titular,Bio 2.,Córdoba,/cv.pdf,/p.jpg,Alt",
        ].join("\n"),
      }).ok,
    ).toBe(false);

    // Empty CSV / missing header
    expect(
      createPortfolioFromCsv({ ...validBase, technologies: "   \n" }).ok,
    ).toBe(false);

    // Unknown or duplicate header columns
    expect(
      createPortfolioFromCsv({
        ...validBase,
        technologies: "id,label\nrust,Rust\n",
      }).ok,
    ).toBe(false);
    expect(
      createPortfolioFromCsv({
        ...validBase,
        technologies: "id,id\nrust,Rust\n",
      }).ok,
    ).toBe(false);

    // Unclosed quote, mid-field quote, trailing characters after quote, and column count mismatch
    for (const badTechCsv of [
      'id,name\nrust,"Rust\n',
      'id,name\nrust,Ru"st\n',
      'id,name\nrust,"Rust"extra\n',
      "id,name\nrust,Rust,extra\n",
    ]) {
      expect(
        createPortfolioFromCsv({ ...validBase, technologies: badTechCsv }).ok,
      ).toBe(false);
    }

    // Strict "true" / "false" boolean check on featured
    for (const badFeatured of ["TRUE", "False", "1", "0", "yes", ""]) {
      expect(
        createPortfolioFromCsv({
          ...validBase,
          projects: [
            "id,title,summary,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
            `zing,Zing,TUI.,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,${badFeatured}`,
          ].join("\n"),
        }).ok,
      ).toBe(false);
    }

    // Malformed pipe-delimited technologyIds
    for (const badPipe of ["rust|", "|rust", "rust||rust"]) {
      expect(
        createPortfolioFromCsv({
          ...validBase,
          projects: [
            "id,title,summary,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
            `zing,Zing,TUI.,open-source,2025,,${badPipe},,https://github.com/Vukio-dev/zing,,,true`,
          ].join("\n"),
        }).ok,
      ).toBe(false);
    }
  });

  test("validates Certification required fields, categories, Spanish calendar issuedDate (rejecting ongoing), reverse-chronological ordering, unique IDs, and deep-freezing", () => {
    expect(CERTIFICATION_CATEGORIES).toEqual([
      "language",
      "course",
      "technical",
    ]);

    const validResult = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      certifications: [
        {
          id: "aptis-esol-c1",
          title: "Aptis ESOL International — Nivel C1",
          issuer: "British Council",
          category: "language",
          issuedDate: "11-12-2026",
          summary: "Acreditación oficial CEFR C1.",
          featured: true,
        },
        {
          id: "tie-same-date",
          title: "Curso de arquitectura",
          issuer: "UCO",
          category: "course",
          issuedDate: "11-12-2026",
          summary: "Empate válido en fecha.",
          featured: false,
        },
        {
          id: "leap-day-cert",
          title: "Certificación técnica en año bisiesto",
          issuer: "Linux Foundation",
          category: "technical",
          issuedDate: "29-02-2024",
          summary: "Fecha válida en año bisiesto.",
          featured: true,
        },
        {
          id: "month-year-cert",
          title: "Diploma mensual",
          issuer: "UCO",
          category: "course",
          issuedDate: "01-2024",
          summary: "Formato MM-YYYY.",
          featured: false,
        },
        {
          id: "year-only-cert",
          title: "Diploma anual",
          issuer: "UCO",
          category: "course",
          issuedDate: "2023",
          summary: "Formato YYYY.",
          featured: false,
        },
      ],
    });
    expect(validResult.ok).toBe(true);
    if (validResult.ok) {
      expect(validResult.portfolio.certifications).toHaveLength(5);
      expect(Object.isFrozen(validResult.portfolio.certifications)).toBe(true);
      expect(Object.isFrozen(validResult.portfolio.certifications[0])).toBe(
        true,
      );
    }

    for (const field of ["id", "title", "issuer", "summary"] as const) {
      expect(
        createPortfolio({
          ...VALID_PORTFOLIO_INPUT,
          certifications: [
            {
              ...VALID_PORTFOLIO_INPUT.certifications[0]!,
              [field]: "   ",
            },
          ],
        }).ok,
      ).toBe(false);
    }

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        certifications: [
          {
            ...VALID_PORTFOLIO_INPUT.certifications[0]!,
            category: "degree" as never,
          },
        ],
      }).ok,
    ).toBe(false);

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        certifications: [
          {
            ...VALID_PORTFOLIO_INPUT.certifications[0]!,
            featured: "true" as never,
          },
        ],
      }).ok,
    ).toBe(false);

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        certifications: [
          VALID_PORTFOLIO_INPUT.certifications[0]!,
          {
            ...VALID_PORTFOLIO_INPUT.certifications[0]!,
            title: "Duplicado",
          },
        ],
      }).ok,
    ).toBe(false);

    for (const badDate of [
      "",
      "   ",
      "ongoing",
      "29-02-2025",
      "31-04-2025",
      "13-2025",
      "2026-12-11",
    ]) {
      expect(
        createPortfolio({
          ...VALID_PORTFOLIO_INPUT,
          certifications: [
            {
              ...VALID_PORTFOLIO_INPUT.certifications[0]!,
              issuedDate: badDate,
            },
          ],
        }).ok,
      ).toBe(false);
    }

    expect(
      createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        certifications: [
          {
            ...VALID_PORTFOLIO_INPUT.certifications[0]!,
            id: "older-cert",
            issuedDate: "01-2024",
          },
          {
            ...VALID_PORTFOLIO_INPUT.certifications[0]!,
            id: "newer-cert",
            issuedDate: "11-12-2026",
          },
        ],
      }).ok,
    ).toBe(false);
  });

  test("parses certifications CSV headers, optional fields, pipe technologyIds, strict featured booleans, and reports invalid dates without breaking sort", () => {
    const validBase = {
      profile: [
        "fullName,alias,domain,headline,bio,location,cvUrl,portraitSrc,portraitAlt",
        "Darío Martínez Kostyuk,Vukio,vukio.dev,Titular,Biografía.,Córdoba,/darioMartinezKostyukCV.pdf,/dario-asl.jpg,Retrato",
      ].join("\n"),
      technologies: "id,name\nrust,Rust\nkubernetes,Kubernetes\n",
      milestones:
        "id,title,organization,category,startDate,endDate,summary,featured\nuco,Grado,UCO,academic,09-2023,ongoing,Resumen.,true\n",
      activities:
        "id,title,role,organization,startDate,endDate,summary,imageSrc,imageAlt,url,milestoneId,technologyIds,featured\n",
      projects:
        "id,title,summary,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured\nzing,Zing,TUI.,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,true\n",
    };

    const parsed = createPortfolioFromCsv({
      ...validBase,
      certifications: [
        "id,title,issuer,category,issuedDate,summary,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
        "k8s-cert,CKA,CNCF,technical,06-2025,Administración de clústeres.,/certifications/cka.pdf,https://cncf.io/verify/cka,uco,kubernetes|rust,false",
        "aptis-esol-c1,Aptis ESOL C1,British Council,language,11-12-2026,Nivel C1 oficial.,,,,,true",
      ].join("\n"),
    });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.portfolio.certifications.map((c) => c.id)).toEqual([
        "aptis-esol-c1",
        "k8s-cert",
      ]);
      expect(parsed.portfolio.certifications[0]).toEqual({
        id: "aptis-esol-c1",
        title: "Aptis ESOL C1",
        issuer: "British Council",
        category: "language",
        issuedDate: "11-12-2026",
        summary: "Nivel C1 oficial.",
        documentSrc: undefined,
        credentialUrl: undefined,
        milestoneId: undefined,
        technologyIds: [],
        featured: true,
      });
      expect(parsed.portfolio.certifications[1]).toEqual({
        id: "k8s-cert",
        title: "CKA",
        issuer: "CNCF",
        category: "technical",
        issuedDate: "06-2025",
        summary: "Administración de clústeres.",
        documentSrc: "/certifications/cka.pdf",
        credentialUrl: "https://cncf.io/verify/cka",
        milestoneId: "uco",
        technologyIds: ["kubernetes", "rust"],
        featured: false,
      });
    }

    // Wrong header column
    expect(
      createPortfolioFromCsv({
        ...validBase,
        certifications:
          "id,title,issuer,category,date,summary,documentSrc,credentialUrl,milestoneId,technologyIds,featured\n",
      }).ok,
    ).toBe(false);

    // Reordered header columns (exact order required for certifications)
    const reorderedHeaders = createPortfolioFromCsv({
      ...validBase,
      certifications: [
        "title,id,issuer,category,issuedDate,summary,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
        "Aptis ESOL C1,aptis-esol-c1,British Council,language,11-12-2026,Nivel C1 oficial.,,,,,true",
      ].join("\n"),
    });
    expect(reorderedHeaders.ok).toBe(false);
    if (!reorderedHeaders.ok) {
      expect(
        reorderedHeaders.errors.some(
          (err) => err.includes("certifications") && err.includes("order"),
        ),
      ).toBe(true);
    }

    // Non-strict featured boolean
    expect(
      createPortfolioFromCsv({
        ...validBase,
        certifications: [
          "id,title,issuer,category,issuedDate,summary,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
          "aptis,Aptis,British Council,language,11-12-2026,Resumen.,,,,,yes",
        ].join("\n"),
      }).ok,
    ).toBe(false);

    // Invalid date alongside valid date still fails cleanly
    const mixedDates = createPortfolioFromCsv({
      ...validBase,
      certifications: [
        "id,title,issuer,category,issuedDate,summary,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
        "bad-cert,Curso en curso,UCO,course,ongoing,No finalizado.,,,,,true",
        "good-cert,Aptis,British Council,language,11-12-2026,Finalizado.,,,,,true",
      ].join("\n"),
    });
    expect(mixedDates.ok).toBe(false);
    if (!mixedDates.ok) {
      expect(
        mixedDates.errors.some(
          (err) => err.includes("bad-cert") && err.includes("issuedDate"),
        ),
      ).toBe(true);
    }
  });

  test("validates optional Certification documentSrc, direct non-Linktree credentialUrl, milestoneId, and unique non-empty technologyIds", () => {
    const validWithAllOptionals = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      certifications: [
        {
          id: "cka-2026",
          title: "Certified Kubernetes Administrator (CKA)",
          issuer: "Linux Foundation",
          category: "technical",
          issuedDate: "06-2026",
          summary: "Administración de clústeres Kubernetes.",
          documentSrc: "/certifications/cncf/cka-2026.pdf",
          credentialUrl: "https://trainingportal.linuxfoundation.org/verify/cka",
          milestoneId: "aula-software-libre",
          technologyIds: ["kubernetes", "talos-linux"],
          featured: true,
        },
        {
          ...VALID_PORTFOLIO_INPUT.certifications[0]!,
          issuedDate: "01-2026",
          technologyIds: [],
        },
      ],
    });
    expect(validWithAllOptionals.ok).toBe(true);
    if (validWithAllOptionals.ok) {
      expect(
        Object.isFrozen(
          validWithAllOptionals.portfolio.certifications[0]?.technologyIds,
        ),
      ).toBe(true);
    }

    for (const invalidDocumentSrc of [
      "",
      "   ",
      " /certifications/a.pdf",
      "/certifications/a.pdf ",
      "/certifications/my cert.pdf",
      "//evil.com/certifications/a.pdf",
      "/certifications//a.pdf",
      "/certifications/../aptisC1.pdf",
      "/certifications/./a.pdf",
      "/certifications/.pdf",
      "/certifications/sub/.pdf",
      "/other/a.pdf",
      "/certifications/a.png",
      "https://example.com/certifications/a.pdf",
    ]) {
      const result = createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        certifications: [
          {
            ...VALID_PORTFOLIO_INPUT.certifications[0]!,
            documentSrc: invalidDocumentSrc,
          },
        ],
      });
      expect(result.ok, `expected rejection for "${invalidDocumentSrc}"`).toBe(
        false,
      );
      if (!result.ok) {
        expect(
          result.errors.some(
            (err) =>
              err.includes("aptis-esol-c1") && err.includes("documentSrc"),
          ),
        ).toBe(true);
      }
    }

    for (const invalidCredentialUrl of [
      "",
      "   ",
      "not-a-url",
      "javascript:alert(1)",
      "mailto:dario@example.com",
      "https://linktree.vukio.dev/verify",
      "https://sub.linktree.vukio.dev/verify",
      "https://linktr.ee/vukio",
      "https://sub.linktr.ee/vukio",
    ]) {
      const result = createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        certifications: [
          {
            ...VALID_PORTFOLIO_INPUT.certifications[0]!,
            credentialUrl: invalidCredentialUrl,
          },
        ],
      });
      expect(
        result.ok,
        `expected rejection for "${invalidCredentialUrl}"`,
      ).toBe(false);
      if (!result.ok) {
        expect(
          result.errors.some(
            (err) =>
              err.includes("aptis-esol-c1") && err.includes("credentialUrl"),
          ),
        ).toBe(true);
      }
    }

    const danglingMilestone = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      certifications: [
        {
          ...VALID_PORTFOLIO_INPUT.certifications[0]!,
          milestoneId: "unknown-milestone",
        },
      ],
    });
    expect(danglingMilestone.ok).toBe(false);
    if (!danglingMilestone.ok) {
      expect(
        danglingMilestone.errors.some(
          (err) =>
            err.includes("aptis-esol-c1") && err.includes("unknown-milestone"),
        ),
      ).toBe(true);
    }

    const danglingTech = createPortfolio({
      ...VALID_PORTFOLIO_INPUT,
      certifications: [
        {
          ...VALID_PORTFOLIO_INPUT.certifications[0]!,
          technologyIds: ["rust", "ansible"],
        },
      ],
    });
    expect(danglingTech.ok).toBe(false);
    if (!danglingTech.ok) {
      expect(
        danglingTech.errors.some(
          (err) => err.includes("aptis-esol-c1") && err.includes("ansible"),
        ),
      ).toBe(true);
    }

    for (const badTechIds of [
      [""],
      ["   "],
      [" rust"],
      ["rust", "rust"],
    ]) {
      const result = createPortfolio({
        ...VALID_PORTFOLIO_INPUT,
        certifications: [
          {
            ...VALID_PORTFOLIO_INPUT.certifications[0]!,
            technologyIds: badTechIds,
          },
        ],
      });
      expect(result.ok, `expected rejection for ${JSON.stringify(badTechIds)}`).toBe(false);
    }

    // CSV duplicate technologyIds ("rust|rust") and Linktree credentialUrl are also rejected via createPortfolioFromCsv
    const csvDuplicateTech = createPortfolioFromCsv({
      profile: [
        "fullName,alias,domain,headline,bio,location,cvUrl,portraitSrc,portraitAlt",
        "Darío Martínez Kostyuk,Vukio,vukio.dev,Titular,Biografía.,Córdoba,/darioMartinezKostyukCV.pdf,/dario-asl.jpg,Retrato",
      ].join("\n"),
      technologies: "id,name\nrust,Rust\n",
      milestones:
        "id,title,organization,category,startDate,endDate,summary,featured\nuco,Grado,UCO,academic,09-2023,ongoing,Resumen.,true\n",
      activities:
        "id,title,role,organization,startDate,endDate,summary,imageSrc,imageAlt,url,milestoneId,technologyIds,featured\n",
      projects:
        "id,title,summary,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured\nzing,Zing,TUI.,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,true\n",
      certifications: [
        "id,title,issuer,category,issuedDate,summary,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
        "dup-cert,Curso Rust,UCO,course,2025,Resumen.,/certifications/rust.pdf,https://linktree.vukio.dev/rust,uco,rust|rust,true",
      ].join("\n"),
    });
    expect(csvDuplicateTech.ok).toBe(false);
    if (!csvDuplicateTech.ok) {
      expect(
        csvDuplicateTech.errors.some((err) => err.includes("linktree.vukio.dev")),
      ).toBe(true);
      expect(
        csvDuplicateTech.errors.some(
          (err) => err.includes("dup-cert") && err.includes("rust"),
        ),
      ).toBe(true);
    }
  });

  test("joins structural and per-locale CSV tables into deeply frozen es and en Portfolios with shared invariants, deterministic sorting, and exact certifications column order", () => {
    const validMultiLocaleInput: PortfolioCsvInput = {
      structural: {
        profile: [
          "\uFEFFalias,fullName,domain,cvUrl,portraitSrc",
          '"Vukio",Darío Martínez Kostyuk,vukio.dev,/darioMartinezKostyukCV.pdf,/dario-asl.jpg',
          "",
        ].join("\r\n"),
        technologies: "name,id\nRust,rust\nKubernetes,kubernetes\nLinux,linux\n\n",
        milestones: [
          "id,category,startDate,endDate,featured",
          "closed-older,academic,09-2021,06-2023,false",
          "ongoing-first,academic,09-2023,ongoing,true",
        ].join("\n"),
        activities: [
          "id,startDate,endDate,imageSrc,url,milestoneId,technologyIds,featured",
          "salmorejotech-2026,2026,,,https://salmorejo.tech/2026,,,false",
          "talleres-asl,09-2023,ongoing,/dario-asl.jpg,https://www.uco.es/aulasoftwarelibre,ongoing-first,linux|kubernetes,true",
        ].join("\r\n"),
        projects: [
          "id,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
          "zing,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,false",
          "k3s-homelab,self-hosted,2025,ongoing,kubernetes|linux,ongoing-first,https://github.com/Vukio-dev/k3sAndRpiSetup,,,true",
        ].join("\n"),
        certifications: [
          "id,category,issuedDate,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
          "k8s-cert,technical,06-2025,/certifications/cka.pdf,https://cncf.io/verify/cka,ongoing-first,kubernetes|rust,false",
          "aptis-esol-c1,language,11-12-2026,,,,,true",
        ].join("\n"),
      },
      locales: {
        es: {
          profile: [
            "location,headline,bio,portraitAlt",
            '"Córdoba, España","Ingeniería, Rust y K8s","Desarrollo en ""Rust"" multiplataforma,\r\nautoalojamiento bare-metal y cloud.",Retrato de Darío',
          ].join("\r\n"),
          milestones: [
            "id,title,organization,summary",
            'closed-older,"Etapa anterior","Universidad de Córdoba (UCO)","Resumen previo."',
            'ongoing-first,"Grado en Ingeniería Informática","Universidad de Córdoba (UCO)","Algoritmia, sistemas y redes."',
          ].join("\n"),
          activities: [
            "id,title,role,organization,summary,imageAlt",
            'salmorejotech-2026,SalmorejoTech 2026,Coordinador general,SalmorejoTech,Coordinación integral del congreso.,',
            'talleres-asl,Talleres de Linux,Coordinador,Aula de Software Libre,"Talleres de ""Linux"", contenedores\ny redes.",Darío en el Aula',
          ].join("\r\n"),
          projects: [
            "id,title,summary",
            "zing,Zing,TUI en Rust para hilorama.",
            "k3s-homelab,K3s Homelab,Clúster bare-metal autoalojado.",
          ].join("\n"),
          certifications: [
            "id,title,issuer,summary",
            "k8s-cert,CKA,CNCF,Administración de clústeres.",
            'aptis-esol-c1,"Aptis ESOL International — Nivel C1","British Council","Acreditación oficial C1."',
          ].join("\n"),
        },
        en: {
          profile: [
            "headline,bio,location,portraitAlt",
            '"Engineering, Rust & K8s","Cross-platform ""Rust"" apps,\r\nbare-metal self-hosting and cloud.","Córdoba, Spain",Portrait of Darío',
          ].join("\r\n"),
          // Intentionally reverse row order in English tables to verify deterministic structural sorting
          milestones: [
            "summary,id,title,organization",
            '"Algorithms, systems, and networks.",ongoing-first,"Bachelor\'s Degree in Computer Engineering","University of Córdoba (UCO)"',
            '"Earlier stage.",closed-older,"Earlier Stage","University of Córdoba (UCO)"',
          ].join("\n"),
          activities: [
            "id,title,role,organization,summary,imageAlt",
            'talleres-asl,Linux Workshops,Coordinator,Aula de Software Libre,"Workshops on ""Linux"", containers\nand networking.",Darío at Aula de Software Libre',
            "salmorejotech-2026,SalmorejoTech 2026,General Coordinator,SalmorejoTech,End-to-end conference coordination.,",
          ].join("\r\n"),
          projects: [
            "id,summary,title",
            "k3s-homelab,Self-hosted bare-metal cluster.,K3s Homelab",
            "zing,Rust TUI for string art.,Zing",
          ].join("\n"),
          certifications: [
            "id,title,issuer,summary",
            'aptis-esol-c1,"Aptis ESOL International — C1 Level","British Council","Official C1 accreditation."',
            "k8s-cert,CKA,CNCF,Cluster administration.",
          ].join("\n"),
        },
      },
    };

    const result = createPortfoliosFromCsv(validMultiLocaleInput);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(Object.isFrozen(result.portfolios)).toBe(true);
    expect(Object.isFrozen(result.portfolios.es)).toBe(true);
    expect(Object.isFrozen(result.portfolios.en)).toBe(true);

    expect(result.portfolios.es.vukio).toEqual({
      fullName: "Darío Martínez Kostyuk",
      alias: "Vukio",
      domain: "vukio.dev",
      headline: "Ingeniería, Rust y K8s",
      bio: 'Desarrollo en "Rust" multiplataforma,\r\nautoalojamiento bare-metal y cloud.',
      location: "Córdoba, España",
      cvUrl: "/darioMartinezKostyukCV.pdf",
      portraitSrc: "/dario-asl.jpg",
      portraitAlt: "Retrato de Darío",
    });
    expect(result.portfolios.en.vukio).toEqual({
      fullName: "Darío Martínez Kostyuk",
      alias: "Vukio",
      domain: "vukio.dev",
      headline: "Engineering, Rust & K8s",
      bio: 'Cross-platform "Rust" apps,\r\nbare-metal self-hosting and cloud.',
      location: "Córdoba, Spain",
      cvUrl: "/darioMartinezKostyukCV.pdf",
      portraitSrc: "/dario-asl.jpg",
      portraitAlt: "Portrait of Darío",
    });

    expect(result.portfolios.es.technologies).toEqual(
      result.portfolios.en.technologies,
    );
    expect(result.portfolios.es.trajectory.milestones.map((m) => m.id)).toEqual([
      "ongoing-first",
      "closed-older",
    ]);
    expect(result.portfolios.en.trajectory.milestones.map((m) => m.id)).toEqual([
      "ongoing-first",
      "closed-older",
    ]);
    expect(result.portfolios.es.activities.map((a) => a.id)).toEqual([
      "talleres-asl",
      "salmorejotech-2026",
    ]);
    expect(result.portfolios.en.activities.map((a) => a.id)).toEqual([
      "talleres-asl",
      "salmorejotech-2026",
    ]);
    expect(result.portfolios.es.projects.map((p) => p.id)).toEqual([
      "k3s-homelab",
      "zing",
    ]);
    expect(result.portfolios.en.projects.map((p) => p.id)).toEqual([
      "k3s-homelab",
      "zing",
    ]);
    expect(result.portfolios.es.certifications.map((c) => c.id)).toEqual([
      "aptis-esol-c1",
      "k8s-cert",
    ]);
    expect(result.portfolios.en.certifications.map((c) => c.id)).toEqual([
      "aptis-esol-c1",
      "k8s-cert",
    ]);

    expect(result.portfolios.en.activities[0]).toMatchObject({
      id: "talleres-asl",
      title: "Linux Workshops",
      imageSrc: "/dario-asl.jpg",
      imageAlt: "Darío at Aula de Software Libre",
      technologyIds: ["linux", "kubernetes"],
      milestoneId: "ongoing-first",
      featured: true,
    });
    expect(result.portfolios.en.activities[1]?.imageSrc).toBeUndefined();
    expect(result.portfolios.en.activities[1]?.imageAlt).toBeUndefined();

    // Exact column order enforced on both structural certifications and per-locale certifications
    const reorderedStructuralCerts = createPortfoliosFromCsv({
      ...validMultiLocaleInput,
      structural: {
        ...validMultiLocaleInput.structural,
        certifications: [
          "category,id,issuedDate,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
          "language,aptis-esol-c1,11-12-2026,,,,,true",
        ].join("\n"),
      },
    });
    expect(reorderedStructuralCerts.ok).toBe(false);
    if (!reorderedStructuralCerts.ok) {
      expect(
        reorderedStructuralCerts.errors.some(
          (err) => err.includes("certifications") && err.includes("order"),
        ),
      ).toBe(true);
    }

    const reorderedLocaleCerts = createPortfoliosFromCsv({
      ...validMultiLocaleInput,
      locales: {
        ...validMultiLocaleInput.locales,
        en: {
          ...validMultiLocaleInput.locales.en,
          certifications: [
            "title,id,issuer,summary",
            '"Aptis ESOL International — C1 Level",aptis-esol-c1,"British Council","Official C1 accreditation."',
            "CKA,k8s-cert,CNCF,Cluster administration.",
          ].join("\n"),
        },
      },
    });
    expect(reorderedLocaleCerts.ok).toBe(false);
    if (!reorderedLocaleCerts.ok) {
      expect(
        reorderedLocaleCerts.errors.some(
          (err) => err.includes("en/certifications") && err.includes("order"),
        ),
      ).toBe(true);
    }
  });

  test("rejects 1:1 parity failures (missing translations, orphan IDs, duplicate IDs, non-singleton profile rows) and malformed multi-locale CSV inputs with explicit locale- and table-scoped errors", () => {
    const validBase: PortfolioCsvInput = {
      structural: {
        profile: [
          "fullName,alias,domain,cvUrl,portraitSrc",
          "Darío Martínez Kostyuk,Vukio,vukio.dev,/darioMartinezKostyukCV.pdf,/dario-asl.jpg",
        ].join("\n"),
        technologies: "id,name\nrust,Rust\nlinux,Linux\n",
        milestones: [
          "id,category,startDate,endDate,featured",
          "uco,academic,09-2023,ongoing,true",
        ].join("\n"),
        activities: [
          "id,startDate,endDate,imageSrc,url,milestoneId,technologyIds,featured",
          "talleres-asl,09-2023,ongoing,/dario-asl.jpg,https://www.uco.es/aulasoftwarelibre,uco,linux,true",
          "salmorejo-2026,2026,,,https://salmorejo.tech/2026,,,false",
        ].join("\n"),
        projects: [
          "id,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
          "zing,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,true",
        ].join("\n"),
        certifications: [
          "id,category,issuedDate,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
          "aptis-esol-c1,language,11-12-2026,,,,,true",
        ].join("\n"),
      },
      locales: {
        es: {
          profile: [
            "headline,bio,location,portraitAlt",
            "Titular,Biografía.,Córdoba,/dario-asl.jpg alt",
          ].join("\n"),
          milestones: [
            "id,title,organization,summary",
            "uco,Grado,UCO,Resumen.",
          ].join("\n"),
          activities: [
            "id,title,role,organization,summary,imageAlt",
            "talleres-asl,Talleres,Coordinador,ASL,Resumen.,Foto ASL",
            "salmorejo-2026,SalmorejoTech,Organizador,ASL,Resumen.,",
          ].join("\n"),
          projects: ["id,title,summary", "zing,Zing,TUI en Rust."].join("\n"),
          certifications: [
            "id,title,issuer,summary",
            "aptis-esol-c1,Aptis C1,British Council,Resumen.",
          ].join("\n"),
        },
        en: {
          profile: [
            "headline,bio,location,portraitAlt",
            "Headline,Biography.,Córdoba,Portrait alt",
          ].join("\n"),
          milestones: [
            "id,title,organization,summary",
            "uco,Degree,UCO,Summary.",
          ].join("\n"),
          activities: [
            "id,title,role,organization,summary,imageAlt",
            "talleres-asl,Workshops,Coordinator,ASL,Summary.,ASL photo",
            "salmorejo-2026,SalmorejoTech,Organizer,ASL,Summary.,",
          ].join("\n"),
          projects: ["id,title,summary", "zing,Zing,Rust TUI."].join("\n"),
          certifications: [
            "id,title,issuer,summary",
            "aptis-esol-c1,Aptis C1,British Council,Summary.",
          ].join("\n"),
        },
      },
    };

    expect(createPortfoliosFromCsv(validBase).ok).toBe(true);

    // Missing id translation across projects, activities, milestones, certifications
    const missingProject = createPortfoliosFromCsv({
      ...validBase,
      locales: {
        ...validBase.locales,
        en: { ...validBase.locales.en, projects: "id,title,summary\n" },
      },
    });
    expect(missingProject.ok).toBe(false);
    if (!missingProject.ok) {
      expect(
        missingProject.errors.some(
          (err) => err.includes("en/projects") && err.includes("zing"),
        ),
      ).toBe(true);
    }

    const missingActivity = createPortfoliosFromCsv({
      ...validBase,
      locales: {
        ...validBase.locales,
        es: {
          ...validBase.locales.es,
          activities: [
            "id,title,role,organization,summary,imageAlt",
            "talleres-asl,Talleres,Coordinador,ASL,Resumen.,Foto ASL",
          ].join("\n"),
        },
      },
    });
    expect(missingActivity.ok).toBe(false);
    if (!missingActivity.ok) {
      expect(
        missingActivity.errors.some(
          (err) =>
            err.includes("es/activities") && err.includes("salmorejo-2026"),
        ),
      ).toBe(true);
    }

    const missingMilestone = createPortfoliosFromCsv({
      ...validBase,
      locales: {
        ...validBase.locales,
        en: {
          ...validBase.locales.en,
          milestones: "id,title,organization,summary\n",
        },
      },
    });
    expect(missingMilestone.ok).toBe(false);
    if (!missingMilestone.ok) {
      expect(
        missingMilestone.errors.some(
          (err) => err.includes("en/milestones") && err.includes("uco"),
        ),
      ).toBe(true);
    }

    const missingCertification = createPortfoliosFromCsv({
      ...validBase,
      locales: {
        ...validBase.locales,
        en: {
          ...validBase.locales.en,
          certifications: "id,title,issuer,summary\n",
        },
      },
    });
    expect(missingCertification.ok).toBe(false);
    if (!missingCertification.ok) {
      expect(
        missingCertification.errors.some(
          (err) =>
            err.includes("en/certifications") && err.includes("aptis-esol-c1"),
        ),
      ).toBe(true);
    }

    // Orphan id row in locale table
    const orphanActivity = createPortfoliosFromCsv({
      ...validBase,
      locales: {
        ...validBase.locales,
        en: {
          ...validBase.locales.en,
          activities: [
            validBase.locales.en.activities,
            "ghost-event,Ghost Event,Attendee,ASL,Orphan row.,",
          ].join("\n"),
        },
      },
    });
    expect(orphanActivity.ok).toBe(false);
    if (!orphanActivity.ok) {
      expect(
        orphanActivity.errors.some(
          (err) =>
            err.includes("en/activities") &&
            err.includes("orphan") &&
            err.includes("ghost-event"),
        ),
      ).toBe(true);
    }

    // Duplicate id row in locale table and structural table
    const duplicateLocaleProject = createPortfoliosFromCsv({
      ...validBase,
      locales: {
        ...validBase.locales,
        en: {
          ...validBase.locales.en,
          projects: [
            "id,title,summary",
            "zing,Zing,First summary.",
            "zing,Zing,Duplicate summary.",
          ].join("\n"),
        },
      },
    });
    expect(duplicateLocaleProject.ok).toBe(false);
    if (!duplicateLocaleProject.ok) {
      expect(
        duplicateLocaleProject.errors.some(
          (err) =>
            err.includes("en/projects") &&
            err.includes("duplicate") &&
            err.includes("zing"),
        ),
      ).toBe(true);
    }

    const duplicateStructuralProject = createPortfoliosFromCsv({
      ...validBase,
      structural: {
        ...validBase.structural,
        projects: [
          "id,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
          "zing,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,true",
          "zing,open-source,2026,,rust,,https://github.com/Vukio-dev/zing,,,false",
        ].join("\n"),
      },
    });
    expect(duplicateStructuralProject.ok).toBe(false);
    if (!duplicateStructuralProject.ok) {
      expect(
        duplicateStructuralProject.errors.some(
          (err) =>
            err.includes("projects") &&
            err.includes("duplicate") &&
            err.includes("zing"),
        ),
      ).toBe(true);
    }

    // Non-singleton structural profile and per-locale profile
    for (const badProfile of [
      "fullName,alias,domain,cvUrl,portraitSrc\n",
      [
        "fullName,alias,domain,cvUrl,portraitSrc",
        "Darío,Vukio,vukio.dev,/cv.pdf,/p.jpg",
        "Otro,Otro,otro.dev,/cv.pdf,/p.jpg",
      ].join("\n"),
    ]) {
      const res = createPortfoliosFromCsv({
        ...validBase,
        structural: { ...validBase.structural, profile: badProfile },
      });
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.errors.some((err) => err.includes("profile"))).toBe(true);
      }
    }

    for (const badLocaleProfile of [
      "headline,bio,location,portraitAlt\n",
      [
        "headline,bio,location,portraitAlt",
        "Headline 1,Bio 1.,Córdoba,Alt 1",
        "Headline 2,Bio 2.,Córdoba,Alt 2",
      ].join("\n"),
    ]) {
      const res = createPortfoliosFromCsv({
        ...validBase,
        locales: {
          ...validBase.locales,
          en: { ...validBase.locales.en, profile: badLocaleProfile },
        },
      });
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.errors.some((err) => err.includes("en/profile"))).toBe(true);
      }
    }

    // Wrong headers, malformed RFC 4180 quotes, non-strict featured, empty pipe segments, invalid issuedDate, duplicate cert techIds, Linktree URL
    const wrongLocaleHeader = createPortfoliosFromCsv({
      ...validBase,
      locales: {
        ...validBase.locales,
        en: {
          ...validBase.locales.en,
          projects: "id,name,summary\nzing,Zing,Summary.\n",
        },
      },
    });
    expect(wrongLocaleHeader.ok).toBe(false);
    if (!wrongLocaleHeader.ok) {
      expect(
        wrongLocaleHeader.errors.some((err) => err.includes("en/projects")),
      ).toBe(true);
    }

    for (const badTechCsv of [
      "   \n",
      "id,label\nrust,Rust\n",
      "id,id\nrust,Rust\n",
      'id,name\nrust,"Rust\n',
      'id,name\nrust,Ru"st\n',
      'id,name\nrust,"Rust"extra\n',
      "id,name\nrust,Rust,extra\n",
    ]) {
      expect(
        createPortfoliosFromCsv({
          ...validBase,
          structural: { ...validBase.structural, technologies: badTechCsv },
        }).ok,
      ).toBe(false);
    }

    for (const badFeatured of ["TRUE", "False", "1", "0", "yes", ""]) {
      expect(
        createPortfoliosFromCsv({
          ...validBase,
          structural: {
            ...validBase.structural,
            projects: [
              "id,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
              `zing,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,${badFeatured}`,
            ].join("\n"),
          },
        }).ok,
      ).toBe(false);
    }

    for (const badPipe of ["rust|", "|rust", "rust||rust"]) {
      expect(
        createPortfoliosFromCsv({
          ...validBase,
          structural: {
            ...validBase.structural,
            projects: [
              "id,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
              `zing,open-source,2025,,${badPipe},,https://github.com/Vukio-dev/zing,,,true`,
            ].join("\n"),
          },
        }).ok,
      ).toBe(false);
    }

    const badCertDomain = createPortfoliosFromCsv({
      ...validBase,
      structural: {
        ...validBase.structural,
        certifications: [
          "id,category,issuedDate,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
          "aptis-esol-c1,language,ongoing,/certifications/c1.pdf,https://linktree.vukio.dev/c1,uco,rust|rust,true",
        ].join("\n"),
      },
    });
    expect(badCertDomain.ok).toBe(false);
    if (!badCertDomain.ok) {
      expect(
        badCertDomain.errors.some(
          (err) => err.includes("aptis-esol-c1") && err.includes("issuedDate"),
        ),
      ).toBe(true);
      expect(
        badCertDomain.errors.some((err) => err.includes("linktree.vukio.dev")),
      ).toBe(true);
      expect(
        badCertDomain.errors.some(
          (err) => err.includes("aptis-esol-c1") && err.includes("rust"),
        ),
      ).toBe(true);
    }
  });

  test("rejects blank required localized strings and per-locale imageSrc/imageAlt mismatches with explicit locale- and table-scoped errors", () => {
    const validBase: PortfolioCsvInput = {
      structural: {
        profile: [
          "fullName,alias,domain,cvUrl,portraitSrc",
          "Darío Martínez Kostyuk,Vukio,vukio.dev,/darioMartinezKostyukCV.pdf,/dario-asl.jpg",
        ].join("\n"),
        technologies: "id,name\nrust,Rust\nlinux,Linux\n",
        milestones: [
          "id,category,startDate,endDate,featured",
          "uco,academic,09-2023,ongoing,true",
        ].join("\n"),
        activities: [
          "id,startDate,endDate,imageSrc,url,milestoneId,technologyIds,featured",
          "talleres-asl,09-2023,ongoing,/dario-asl.jpg,https://www.uco.es/aulasoftwarelibre,uco,linux,true",
          "salmorejo-2026,2026,,,https://salmorejo.tech/2026,,,false",
        ].join("\n"),
        projects: [
          "id,status,startDate,endDate,technologyIds,milestoneId,repositoryUrl,documentationUrl,deploymentUrl,featured",
          "zing,open-source,2025,,rust,,https://github.com/Vukio-dev/zing,,,true",
        ].join("\n"),
        certifications: [
          "id,category,issuedDate,documentSrc,credentialUrl,milestoneId,technologyIds,featured",
          "aptis-esol-c1,language,11-12-2026,,,,,true",
        ].join("\n"),
      },
      locales: {
        es: {
          profile: [
            "headline,bio,location,portraitAlt",
            "Titular,Biografía.,Córdoba,Retrato",
          ].join("\n"),
          milestones: [
            "id,title,organization,summary",
            "uco,Grado,UCO,Resumen.",
          ].join("\n"),
          activities: [
            "id,title,role,organization,summary,imageAlt",
            "talleres-asl,Talleres,Coordinador,ASL,Resumen.,Foto ASL",
            "salmorejo-2026,SalmorejoTech,Organizador,ASL,Resumen.,",
          ].join("\n"),
          projects: ["id,title,summary", "zing,Zing,TUI en Rust."].join("\n"),
          certifications: [
            "id,title,issuer,summary",
            "aptis-esol-c1,Aptis C1,British Council,Resumen.",
          ].join("\n"),
        },
        en: {
          profile: [
            "headline,bio,location,portraitAlt",
            "Headline,Biography.,Córdoba,Portrait",
          ].join("\n"),
          milestones: [
            "id,title,organization,summary",
            "uco,Degree,UCO,Summary.",
          ].join("\n"),
          activities: [
            "id,title,role,organization,summary,imageAlt",
            "talleres-asl,Workshops,Coordinator,ASL,Summary.,ASL photo",
            "salmorejo-2026,SalmorejoTech,Organizer,ASL,Summary.,",
          ].join("\n"),
          projects: ["id,title,summary", "zing,Zing,Rust TUI."].join("\n"),
          certifications: [
            "id,title,issuer,summary",
            "aptis-esol-c1,Aptis C1,British Council,Summary.",
          ].join("\n"),
        },
      },
    };

    // Blank localized strings in en across all 5 localized tables while es stays valid
    const blankCases: Array<{
      readonly table: keyof PortfolioCsvInput["locales"]["en"];
      readonly csv: string;
      readonly expectedScope: string;
      readonly expectedToken: string;
    }> = [
      {
        table: "profile",
        csv: "headline,bio,location,portraitAlt\n   ,Biography.,Córdoba,Portrait\n",
        expectedScope: "en/profile",
        expectedToken: "headline",
      },
      {
        table: "projects",
        csv: "id,title,summary\nzing,Zing,   \n",
        expectedScope: "en/projects",
        expectedToken: "zing",
      },
      {
        table: "activities",
        csv: [
          "id,title,role,organization,summary,imageAlt",
          "talleres-asl,Workshops,   ,ASL,Summary.,ASL photo",
          "salmorejo-2026,SalmorejoTech,Organizer,ASL,Summary.,",
        ].join("\n"),
        expectedScope: "en/activities",
        expectedToken: "talleres-asl",
      },
      {
        table: "milestones",
        csv: "id,title,organization,summary\nuco,Degree,   ,Summary.\n",
        expectedScope: "en/milestones",
        expectedToken: "uco",
      },
      {
        table: "certifications",
        csv: "id,title,issuer,summary\naptis-esol-c1,Aptis C1,British Council,   \n",
        expectedScope: "en/certifications",
        expectedToken: "aptis-esol-c1",
      },
    ];

    for (const testCase of blankCases) {
      const result = createPortfoliosFromCsv({
        ...validBase,
        locales: {
          ...validBase.locales,
          en: {
            ...validBase.locales.en,
            [testCase.table]: testCase.csv,
          },
        },
      });
      expect(result.ok, `expected rejection for ${testCase.expectedScope}`).toBe(
        false,
      );
      if (!result.ok) {
        expect(
          result.errors.some(
            (err) =>
              err.includes(testCase.expectedScope) &&
              err.includes(testCase.expectedToken),
          ),
        ).toBe(true);
      }
    }

    // Per-locale imageSrc / imageAlt mismatch: missing or blank imageAlt in en while es is valid
    for (const missingAlt of ["", "   "]) {
      const result = createPortfoliosFromCsv({
        ...validBase,
        locales: {
          ...validBase.locales,
          en: {
            ...validBase.locales.en,
            activities: [
              "id,title,role,organization,summary,imageAlt",
              `talleres-asl,Workshops,Coordinator,ASL,Summary.,${missingAlt}`,
              "salmorejo-2026,SalmorejoTech,Organizer,ASL,Summary.,",
            ].join("\n"),
          },
        },
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(
          result.errors.some(
            (err) =>
              err.includes("en/activities") &&
              err.includes("talleres-asl") &&
              err.includes("imageAlt"),
          ),
        ).toBe(true);
      }
    }

    // Per-locale imageSrc / imageAlt mismatch: imageAlt defined in en when structural imageSrc is empty
    const unexpectedAlt = createPortfoliosFromCsv({
      ...validBase,
      locales: {
        ...validBase.locales,
        en: {
          ...validBase.locales.en,
          activities: [
            "id,title,role,organization,summary,imageAlt",
            "talleres-asl,Workshops,Coordinator,ASL,Summary.,ASL photo",
            "salmorejo-2026,SalmorejoTech,Organizer,ASL,Summary.,Unexpected alt without imageSrc",
          ].join("\n"),
        },
      },
    });
    expect(unexpectedAlt.ok).toBe(false);
    if (!unexpectedAlt.ok) {
      expect(
        unexpectedAlt.errors.some(
          (err) =>
            err.includes("en/activities") &&
            err.includes("salmorejo-2026") &&
            err.includes("imageAlt"),
        ),
      ).toBe(true);
    }
  });
});
