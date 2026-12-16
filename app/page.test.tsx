import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { PortfolioSections } from "@/app/_components/portfolio-sections";
import { createPortfolio } from "@/domain/portfolio";
import { BRAND_SPECIMEN_PORTFOLIO } from "./brand/portfolio-fixture";
import Home from "./page";
import { loadPortfolio } from "./portfolio-data";

describe("/ production Portfolio route & CSV content tables (Seam 3)", () => {
  test("seeds all five Spanish curriculum CSV tables without duplicating SalmorejoTech 2026 in Trajectory while keeping /brand isolated", () => {
    const portfolio = loadPortfolio();

    expect(Object.isFrozen(portfolio)).toBe(true);
    expect(portfolio.vukio).toMatchObject({
      fullName: "Darío Martínez Kostyuk",
      alias: "Vukio",
      domain: "vukio.dev",
      location: "Córdoba, España",
      cvUrl: "/darioMartinezKostyukCV.pdf",
      portraitSrc: "/dario-asl.jpg",
    });
    expect(portfolio.vukio.bio).toMatch(/Rust/);
    expect(portfolio.vukio.bio).toMatch(/K3s/);
    expect(portfolio.vukio.bio).toMatch(/infraestructura/i);

    expect(portfolio.technologies.map((tech) => tech.name)).toEqual([
      "Rust",
      "C++",
      "Python",
      "Linux",
      "Kubernetes",
      "Docker",
      "Argo CD",
      "C",
      "CSS",
      "HTML",
      "JavaScript",
      "Java",
      "Bash",
      "Flutter",
      "Next.js",
      "React",
      "Tailwind CSS",
      "Inkscape",
      "Figma",
      "GIMP",
      "Git",
      "GitHub",
      "GitHub Actions",
      "Notion",
      "Pi-hole",
      "Raspberry Pi",
      "Rancher",
      "TUI",
      "Dioxus",
      "CI/CD",
    ]);

    expect(portfolio.projects.map((project) => project.title)).toEqual([
      "K3s on RaspberryPi Homelab",
      "V-inder",
      "Zing",
    ]);
    expect(portfolio.projects.map((p) => p.links.repositoryUrl)).toEqual([
      "https://github.com/Vukio-dev/k3sAndRpiSetup",
      "https://github.com/Vukio-dev/v_inder",
      "https://github.com/Vukio-dev/zing",
    ]);

    expect(portfolio.activities).toHaveLength(2);
    expect(
      portfolio.activities.some((a) => /secretar/i.test(`${a.id} ${a.title} ${a.role}`)),
    ).toBe(false);

    const aslActivity = portfolio.activities.find((a) =>
      /Aula de Software Libre/i.test(a.organization),
    );
    expect(aslActivity?.imageSrc).toBe("/dario-asl.jpg");
    expect(aslActivity?.milestoneId).toBe("aula-software-libre-coordinador");
    expect(aslActivity?.featured).toBe(true);

    const salmorejoActivity = portfolio.activities.find((a) =>
      /SalmorejoTech 2026/i.test(a.title),
    );
    expect(salmorejoActivity).toBeDefined();
    expect(salmorejoActivity?.imageSrc).toBeUndefined();
    expect(salmorejoActivity?.startDate).toBe("2026");
    expect(salmorejoActivity?.endDate).toBeUndefined();
    expect(salmorejoActivity?.featured).toBe(true);

    expect(
      portfolio.trajectory.milestones.map((m) => ({
        id: m.id,
        category: m.category,
        startDate: m.startDate,
        endDate: m.endDate,
        featured: m.featured,
      })),
    ).toEqual([
      {
        id: "uco-ingenieria-informatica",
        category: "academic",
        startDate: "09-2023",
        endDate: "ongoing",
        featured: true,
      },
      {
        id: "aula-software-libre-coordinador",
        category: "community",
        startDate: "09-2023",
        endDate: "ongoing",
        featured: false,
      },
      {
        id: "aula-software-libre-salmorejotech-viii",
        category: "community",
        startDate: "09-2026",
        endDate: "ongoing",
        featured: false,
      },
      {
        id: "consejo-estudiantes-pleno",
        category: "community",
        startDate: "09-2026",
        endDate: "ongoing",
        featured: false,
      },
      {
        id: "consejo-estudiantes-permanente",
        category: "community",
        startDate: "09-2026",
        endDate: "ongoing",
        featured: true,
      },
      {
        id: "junta-escuela-uco",
        category: "community",
        startDate: "09-2026",
        endDate: "ongoing",
        featured: true,
      },
      {
        id: "aula-software-libre-salmorejotech-vii",
        category: "community",
        startDate: "09-2025",
        endDate: "09-2026",
        featured: true,
      },
      {
        id: "aula-software-libre-secretario",
        category: "community",
        startDate: "09-2024",
        endDate: "09-2025",
        featured: true,
      },
      {
        id: "aula-software-libre-salmorejotech-vi",
        category: "community",
        startDate: "09-2024",
        endDate: "09-2025",
        featured: false,
      },
      {
        id: "aula-software-libre-salmorejotech-v",
        category: "community",
        startDate: "09-2023",
        endDate: "09-2024",
        featured: false,
      },
    ]);
    expect(
      portfolio.trajectory.milestones.some((m) =>
        /SalmorejoTech 2026/i.test(`${m.title} ${m.organization}`),
      ),
    ).toBe(false);

    expect(portfolio).not.toBe(BRAND_SPECIMEN_PORTFOLIO);
    expect(BRAND_SPECIMEN_PORTFOLIO.projects).toHaveLength(5);
  });

  test("renders frosted sticky navigation bar with Proyectos, Actividades, and Trayectoria anchors, theme toggle, and exclusive Linktree primary-radial CTA with zero mailto:, tel:, or personal social links", () => {
    const { container } = render(<Home />);

    const nav = screen.getByRole("navigation", {
      name: /Navegación principal/i,
    });
    const scopedNav = within(nav);

    expect(
      scopedNav.getByRole("link", { name: /vukio\.dev/i }).getAttribute("href"),
    ).toBe("/");

    const sectionLinks = ["Proyectos", "Actividades", "Trayectoria"].map(
      (label) => scopedNav.getByRole("link", { name: label }),
    );
    expect(sectionLinks.map((el) => el.getAttribute("href"))).toEqual([
      "#proyectos",
      "#actividades",
      "#trayectoria",
    ]);

    expect(
      scopedNav.getByRole("button", { name: /Alternar modo oscuro/i }),
    ).toBeDefined();

    const cta = scopedNav.getByRole("link", { name: /^Redes y contacto$/i });
    expect(cta.getAttribute("href")).toBe("https://linktree.vukio.dev");

    const allLinks = Array.from(container.querySelectorAll("a"));
    const linktreeLinks = allLinks.filter(
      (link) => link.getAttribute("href") === "https://linktree.vukio.dev",
    );
    expect(linktreeLinks).toHaveLength(1);
    expect(container.querySelectorAll(".bg-accent-radial")).toHaveLength(1);
    expect(nav.querySelectorAll(".bg-accent-radial")).toHaveLength(1);

    for (const link of allLinks) {
      const href = link.getAttribute("href") ?? "";
      expect(href).not.toMatch(
        /^mailto:|^tel:|linkedin\.com|x\.com|twitter\.com|bsky\.app|vercel\.com|nextjs\.org/i,
      );
      expect(href).not.toMatch(/^https?:\/\/(www\.)?github\.com\/[^/]+\/?$/i);
    }
  });

  test("raises primary Navbar inline links and mobile/tablet menu toggle breakpoint to lg, toggles dropdown with Escape and link click, and keeps public/certifications free of aptisC1.pdf", () => {
    render(<Home />);

    const nav = screen.getByRole("navigation", {
      name: /Navegación principal/i,
    });
    const scopedNav = within(nav);

    const inlineList = nav.querySelector("ul");
    expect(inlineList).not.toBeNull();
    const inlineClasses = inlineList!.className.split(/\s+/);
    expect(inlineClasses).toContain("hidden");
    expect(inlineClasses).toContain("lg:flex");
    expect(inlineClasses).not.toContain("md:flex");

    const menuButton = scopedNav.getByRole("button", { name: "Abrir menú" });
    const buttonClasses = menuButton.className.split(/\s+/);
    expect(buttonClasses).toContain("lg:hidden");
    expect(buttonClasses).not.toContain("md:hidden");
    expect(menuButton.getAttribute("aria-expanded")).toBe("false");

    const menuId = menuButton.getAttribute("aria-controls");
    expect(menuId).toBeTruthy();
    expect(document.getElementById(menuId!)).toBeNull();

    fireEvent.click(menuButton);
    expect(menuButton.getAttribute("aria-expanded")).toBe("true");
    expect(menuButton.getAttribute("aria-label")).toBe("Cerrar menú");

    const dropdownPanel = document.getElementById(menuId!);
    expect(dropdownPanel).not.toBeNull();
    const panelClasses = dropdownPanel!.className.split(/\s+/);
    expect(panelClasses).toContain("lg:hidden");
    expect(panelClasses).not.toContain("md:hidden");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(menuButton.getAttribute("aria-expanded")).toBe("false");
    expect(document.getElementById(menuId!)).toBeNull();

    fireEvent.click(menuButton);
    const reopenedPanel = document.getElementById(menuId!);
    expect(reopenedPanel).not.toBeNull();
    fireEvent.click(
      within(reopenedPanel!).getByRole("link", { name: "Proyectos" }),
    );
    expect(menuButton.getAttribute("aria-expanded")).toBe("false");
    expect(document.getElementById(menuId!)).toBeNull();

    expect(existsSync(join(process.cwd(), "public", "aptisC1.pdf"))).toBe(
      false,
    );
    const certificationsDir = join(process.cwd(), "public", "certifications");
    expect(existsSync(certificationsDir)).toBe(true);
    expect(statSync(certificationsDir).isDirectory()).toBe(true);
  });

  test("renders the Vukio opening hero with concentric 24px - 4px = 20px portrait frame, Spanish bio and technical interests, Córdoba, España metadata, secondary Ver CV (PDF · EN) link, and edge-faded Technologies marquee", () => {
    const { container } = render(<Home />);

    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Darío Martínez Kostyuk",
    });
    const heroHeader = heading.closest("header");
    expect(heroHeader).not.toBeNull();
    const scopedHero = within(heroHeader!);

    const portrait = scopedHero.getByRole("img", {
      name: /Retrato de Darío Martínez Kostyuk/i,
    });
    expect(portrait.getAttribute("src")).toContain("dario-asl.jpg");
    const portraitInset = portrait.closest(".surface-inner");
    expect(portraitInset).not.toBeNull();
    const portraitSurface = portraitInset!.parentElement as HTMLElement | null;
    expect(portraitSurface).not.toBeNull();
    expect(portraitSurface!.style.getPropertyValue("--surface-radius")).toBe(
      "24px",
    );
    expect(portraitSurface!.style.getPropertyValue("--surface-padding")).toBe(
      "4px",
    );
    expect(
      portraitSurface!.style.getPropertyValue("--surface-inner-radius"),
    ).toBe("20px");

    expect(heroHeader!.textContent).toContain("Vukio");
    expect(heroHeader!.textContent).toContain("vukio.dev");
    expect(scopedHero.getByText("Córdoba, España")).toBeDefined();
    expect(heroHeader!.textContent).toMatch(/Rust/);
    expect(heroHeader!.textContent).toMatch(/K3s/);
    expect(heroHeader!.textContent).toMatch(/cloud-native/i);

    const cvLink = scopedHero.getByRole("link", {
      name: /Ver CV \(PDF · EN\)/i,
    });
    expect(cvLink.getAttribute("href")).toBe("/darioMartinezKostyukCV.pdf");
    expect(cvLink.querySelector(".bg-accent-radial")).toBeNull();
    expect(cvLink.querySelector("svg")).toBeNull();

    const marqueeFade = container.querySelector(".carousel-fade");
    expect(marqueeFade).not.toBeNull();
    const marqueeTrack = marqueeFade!.querySelector(".carousel-track");
    expect(marqueeTrack).not.toBeNull();
    expect(
      marqueeTrack!.querySelectorAll("[aria-hidden='true']").length,
    ).toBeGreaterThan(0);

    const techList = within(marqueeFade as HTMLElement).getByRole("list", {
      name: /Tecnologías/i,
    });
    const techItems = within(techList)
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(techItems).toHaveLength(30);
    expect(techItems.slice(0, 7)).toEqual([
      "Rust",
      "C++",
      "Python",
      "Linux",
      "Kubernetes",
      "Docker",
      "Argo CD",
    ]);

    expect(
      container.querySelectorAll(
        "progress, meter, [role='progressbar'], [role='meter']",
      ),
    ).toHaveLength(0);
    const mainText = screen.getByRole("main").textContent ?? "";
    expect(mainText).not.toMatch(/[★☆⭐]/u);
    expect(mainText).not.toMatch(
      /\b\d+(?:\.\d+)?\s*%|\b\d+\s*\/\s*(?:5|10|100)\b/,
    );
  });

  test("renders falling botanical cubes inside the Vukio hero header and disables them under prefers-reduced-motion: reduce", () => {
    const originalMatchMedia = window.matchMedia;

    try {
      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const normalMount = render(<Home />);
      const heroHeader = screen
        .getByRole("heading", { level: 1, name: "Darío Martínez Kostyuk" })
        .closest("header");
      expect(heroHeader).not.toBeNull();
      expect(
        heroHeader!.querySelectorAll(".hero-cube").length,
      ).toBeGreaterThanOrEqual(10);

      normalMount.unmount();

      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<Home />);
      const reducedHeroHeader = screen
        .getByRole("heading", { level: 1, name: "Darío Martínez Kostyuk" })
        .closest("header");
      expect(reducedHeroHeader).not.toBeNull();
      expect(reducedHeroHeader!.querySelectorAll(".hero-cube")).toHaveLength(0);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  test("renders 01 · Proyectos (#proyectos) with flagship K3s architecture diagram, CSV Project cards in reverse chronological order, clean Spanish status labels, formatted periods, Milestone origin, Technologies, and direct repository links", () => {
    render(<Home />);

    const projectsSection = screen.getByRole("region", {
      name: /Proyectos/i,
    });
    expect(projectsSection.getAttribute("id")).toBe("proyectos");
    expect(projectsSection.textContent).toContain("01 · Proyectos");

    const scoped = within(projectsSection);
    const cards = scoped.getAllByRole("article");
    expect(cards).toHaveLength(3);

    const titles = cards.map(
      (card) => within(card).getByRole("heading", { level: 3 }).textContent,
    );
    expect(titles).toEqual(["K3s on RaspberryPi Homelab", "V-inder", "Zing"]);

    const homelabScoped = within(cards[0]!);
    expect(homelabScoped.getByText("Self-hosted")).toBeDefined();
    expect(homelabScoped.getByText("2025 — presente")).toBeDefined();
    expect(homelabScoped.queryByText(/Origen:/i)).toBeNull();
    for (const techName of [
      "Kubernetes",
      "Linux",
      "Docker",
      "Argo CD",
      "CI/CD",
    ]) {
      expect(homelabScoped.getAllByText(techName).length).toBeGreaterThan(0);
    }
    const homelabRepoLink = homelabScoped.getByRole("link", {
      name: /Repositorio/i,
    });
    expect(homelabRepoLink.getAttribute("href")).toBe(
      "https://github.com/Vukio-dev/k3sAndRpiSetup",
    );
    expect(homelabRepoLink.querySelector("svg")).toBeNull();
    expect(cards[0]!.querySelectorAll("img")).toHaveLength(0);
    const homelabDiagram = homelabScoped.getByRole("img", {
      name: /Arquitectura del homelab K3s en Raspberry Pi 5/i,
    });
    const homelabFigure = homelabDiagram.closest("figure");
    expect(homelabFigure).not.toBeNull();
    expect(homelabFigure!.querySelector("figcaption")).toBeNull();

    const vinderScoped = within(cards[1]!);
    expect(vinderScoped.getByText("Open-source")).toBeDefined();
    expect(vinderScoped.getByText("2025 — presente")).toBeDefined();
    expect(vinderScoped.getByText("Rust")).toBeDefined();
    expect(vinderScoped.getByText("Dioxus")).toBeDefined();
    expect(
      vinderScoped
        .getByRole("link", { name: /Repositorio/i })
        .getAttribute("href"),
    ).toBe("https://github.com/Vukio-dev/v_inder");

    const zingScoped = within(cards[2]!);
    expect(zingScoped.getByText("Open-source")).toBeDefined();
    expect(zingScoped.getByText("2025")).toBeDefined();
    expect(zingScoped.getByText("Rust")).toBeDefined();
    expect(zingScoped.getByText("TUI")).toBeDefined();
    expect(zingScoped.getByText("CI/CD")).toBeDefined();
    expect(
      zingScoped
        .getByRole("link", { name: /Repositorio/i })
        .getAttribute("href"),
    ).toBe("https://github.com/Vukio-dev/zing");

    expect(
      scoped.queryByRole("button", { name: /Ver todo|Mostrar destacados/i }),
    ).toBeNull();
  });

  test("renders 02 · Actividades (#actividades) with concentric 28px - 16px = 12px photographed card and clean editorial card without placeholder frame for SalmorejoTech 2026", () => {
    render(<Home />);

    const activitiesSection = screen.getByRole("region", {
      name: /Actividades, talleres y eventos/i,
    });
    expect(activitiesSection.getAttribute("id")).toBe("actividades");
    expect(activitiesSection.textContent).toContain("02 · Actividades");

    const scoped = within(activitiesSection);
    const cards = scoped.getAllByRole("article");
    expect(cards).toHaveLength(2);

    const titles = cards.map(
      (card) => within(card).getByRole("heading", { level: 3 }).textContent,
    );
    expect(titles).toEqual([
      "Talleres de Linux y autoalojamiento",
      "SalmorejoTech 2026",
    ]);
    expect(
      scoped.queryByRole("heading", {
        name: /Secretaría y gestión académica/i,
      }),
    ).toBeNull();

    const aslCard = cards[0]!;
    expect(aslCard.style.getPropertyValue("--surface-radius")).toBe("28px");
    expect(aslCard.style.getPropertyValue("--surface-padding")).toBe("16px");
    expect(aslCard.style.getPropertyValue("--surface-inner-radius")).toBe(
      "12px",
    );
    expect(aslCard.getAttribute("data-media-side")).toBe("left");
    const aslMediaFrame = aslCard.querySelector(".surface-inner");
    const aslHeading = within(aslCard).getByRole("heading", { level: 3 });
    expect(aslMediaFrame).not.toBeNull();
    expect(aslMediaFrame!.className).toContain("aspect-[16/10]");
    expect(
      Boolean(
        aslMediaFrame!.compareDocumentPosition(aslHeading) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);

    const aslScoped = within(aslCard);
    const aslPhoto = aslScoped.getByRole("img", {
      name: /Darío Martínez Kostyuk en el Aula de Software Libre/i,
    });
    expect(aslPhoto.getAttribute("src")).toContain("dario-asl.jpg");
    expect(aslScoped.getByText("Coordinador")).toBeDefined();
    expect(
      aslScoped.getByText("Aula de Software Libre · Universidad de Córdoba"),
    ).toBeDefined();
    expect(aslScoped.getAllByText("09-2023 — presente").length).toBeGreaterThan(
      0,
    );
    expect(
      aslScoped.getByText(/Hito: Coordinador en el Aula de Software Libre/i),
    ).toBeDefined();
    for (const techName of ["Linux", "Kubernetes", "Docker"]) {
      expect(aslScoped.getByText(techName)).toBeDefined();
    }
    const aslActivityLink = aslScoped.getByRole("link", {
      name: "Ver actividad: Talleres de Linux y autoalojamiento",
    });
    expect(aslActivityLink.getAttribute("href")).toBe(
      "https://www.uco.es/aulasoftwarelibre",
    );
    expect(aslActivityLink.querySelector("svg")).toBeNull();

    const salmorejoCard = cards[1]!;
    const salmorejoScoped = within(salmorejoCard);
    expect(salmorejoCard.style.getPropertyValue("--surface-radius")).toBe(
      "28px",
    );
    expect(salmorejoCard.style.getPropertyValue("--surface-padding")).toBe(
      "20px",
    );
    expect(salmorejoCard.getAttribute("data-media-side")).toBe("right");
    expect(salmorejoCard.querySelectorAll("img")).toHaveLength(0);
    expect(salmorejoCard.querySelector(".surface-inner")).toBeNull();
    expect(salmorejoScoped.getByText("Coordinador general")).toBeDefined();
    expect(salmorejoScoped.getByText("SalmorejoTech")).toBeDefined();
    expect(salmorejoScoped.getByText("2026")).toBeDefined();
    expect(salmorejoScoped.queryByText(/Hito:/i)).toBeNull();
    expect(
      salmorejoScoped
        .getByRole("link", { name: "Ver actividad: SalmorejoTech 2026" })
        .getAttribute("href"),
    ).toBe("https://salmorejo.tech/2026");
  });

  test("renders 01 · Proyectos, 02 · Actividades, and 03 · Trayectoria in exact landmark order below the hero without duplicating SalmorejoTech 2026 in #trayectoria", () => {
    render(<Home />);

    const heroHeader = screen
      .getByRole("heading", { level: 1, name: "Darío Martínez Kostyuk" })
      .closest("header")!;
    const regions = screen.getAllByRole("region");
    expect(regions.map((region) => region.getAttribute("id"))).toEqual([
      "proyectos",
      "actividades",
      "trayectoria",
    ]);
    expect(regions[0]!.textContent).toContain("01 · Proyectos");
    expect(regions[1]!.textContent).toContain("02 · Actividades");
    expect(regions[2]!.textContent).toContain("03 · Trayectoria");
    expect(
      Boolean(
        heroHeader.compareDocumentPosition(regions[0]!) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);

    const trajectorySection = screen.getByRole("region", {
      name: /Trayectoria académica y profesional/i,
    });
    expect(trajectorySection.getAttribute("id")).toBe("trayectoria");
    expect(trajectorySection.textContent).not.toMatch(
      /\bacademic\b|\bcommunity\b|\bexperience\b|\bMilestones\b/,
    );
    expect(trajectorySection.textContent).not.toMatch(/SalmorejoTech 2026/i);

    const scoped = within(trajectorySection);
    const cards = scoped.getAllByRole("article");
    expect(cards).toHaveLength(5);

    const titles = cards.map(
      (card) => within(card).getByRole("heading", { level: 3 }).textContent,
    );
    expect(titles).toEqual([
      "Grado en Ingeniería Informática (Mención en Computación)",
      "Miembro del Permanente del Consejo de Estudiantes de la EPSC",
      "Miembro de la Junta de Escuela de la EPSC",
      "Coordinador del SalmorejoTech VII",
      "Secretario del Aula de Software Libre",
    ]);

    const ucoScoped = within(cards[0]!);
    expect(ucoScoped.getByText("Formación académica")).toBeDefined();
    expect(ucoScoped.getByText("Universidad de Córdoba (UCO)")).toBeDefined();
    expect(ucoScoped.getByText("09-2023 — presente")).toBeDefined();

    const salmorejoViiScoped = within(cards[3]!);
    expect(salmorejoViiScoped.getByText("Comunidad")).toBeDefined();
    expect(
      salmorejoViiScoped.getByText("Aula de Software Libre · UCO"),
    ).toBeDefined();
    expect(salmorejoViiScoped.getByText("09-2025 — 09-2026")).toBeDefined();

    const aslSecretaryScoped = within(cards[4]!);
    expect(aslSecretaryScoped.getByText("Comunidad")).toBeDefined();
    expect(
      aslSecretaryScoped.getByText("Aula de Software Libre · UCO"),
    ).toBeDefined();
    expect(aslSecretaryScoped.getByText("09-2024 — 09-2025")).toBeDefined();

    expect(
      within(regions[0]!).queryByRole("button", {
        name: /Ver todo|Mostrar destacados/i,
      }),
    ).toBeNull();
    expect(
      within(regions[1]!).queryByRole("button", {
        name: /Ver todo|Mostrar destacados/i,
      }),
    ).toBeNull();
    expect(
      scoped.getByRole("button", { name: "Ver todo (10)" }),
    ).toBeDefined();
  });

  test("supports inline Ver todo (N) disclosure across all three sections, recomputes visible Activity alternation when a mid-sequence item expands, preserves ADR 0001 channel rules, and omits the toggle when all items are featured", async () => {
    const base = loadPortfolio();
    const archiveResult = createPortfolio({
      vukio: base.vukio,
      technologies: base.technologies,
      trajectory: {
        milestones: [
          {
            id: "uco-grado",
            title: "Grado en Ingeniería Informática",
            organization: "Universidad de Córdoba (UCO)",
            category: "academic",
            startDate: "09-2023",
            endDate: "ongoing",
            summary: "Formación universitaria en computación y sistemas.",
            featured: true,
          },
          {
            id: "practicas-sistemas",
            title: "Ingeniería de sistemas Linux",
            organization: "Laboratorio Universitario de Redes",
            category: "experience",
            startDate: "06-2024",
            endDate: "05-2025",
            summary:
              "Automatización de despliegue y operación de nodos Linux.",
            featured: false,
          },
        ],
      },
      activities: [
        {
          id: "act-ongoing-featured",
          title: "Coordinación técnica continua",
          role: "Coordinador",
          organization: "Aula de Software Libre · UCO",
          startDate: "09-2024",
          endDate: "ongoing",
          summary: "Talleres semanales de software libre.",
          imageSrc: "/dario-asl.jpg",
          imageAlt: "Sesión en el Aula de Software Libre",
          technologyIds: ["linux"],
          featured: true,
        },
        {
          id: "act-mid-archived",
          title: "Seminario intermedio archivado",
          role: "Ponente",
          organization: "Aula de Software Libre · UCO",
          startDate: "2026",
          summary: "Sesión monográfica sobre contenedores sin privilegios.",
          technologyIds: ["docker"],
          featured: false,
        },
        {
          id: "act-older-featured",
          title: "Jornada inaugural destacada",
          role: "Organizador",
          organization: "SalmorejoTech",
          startDate: "2025",
          summary: "Organización logística y técnica del encuentro anual.",
          url: "https://salmorejo.tech/2025",
          technologyIds: [],
          featured: true,
        },
      ],
      projects: [
        {
          id: "proj-featured-full-links",
          title: "Plataforma declarativa K3s",
          summary: "Clúster autoalojado con documentación y estado público.",
          status: "production",
          startDate: "2025",
          endDate: "ongoing",
          technologyIds: ["kubernetes", "linux"],
          milestoneId: "uco-grado",
          links: {
            repositoryUrl: "https://github.com/Vukio-dev/k3s-platform",
            documentationUrl: "https://docs.vukio.dev/k3s-platform",
            deploymentUrl: "https://status.vukio.dev",
          },
          featured: true,
        },
        {
          id: "proj-archived",
          title: "Prototipo histórico en C++",
          summary: "Implementación académica previa archivada.",
          status: "archived",
          startDate: "2024",
          technologyIds: ["cpp"],
          links: {
            repositoryUrl: "https://github.com/Vukio-dev/cpp-proto",
          },
          featured: false,
        },
      ],
    });
    expect(archiveResult.ok).toBe(true);
    if (!archiveResult.ok) return;

    const firstRender = render(
      <PortfolioSections portfolio={archiveResult.portfolio} />,
    );

    const projectsScoped = within(
      screen.getByRole("region", { name: /Proyectos/i }),
    );
    expect(projectsScoped.getAllByRole("article")).toHaveLength(1);
    expect(
      projectsScoped
        .getByRole("link", { name: "Repositorio de Plataforma declarativa K3s" })
        .getAttribute("href"),
    ).toBe("https://github.com/Vukio-dev/k3s-platform");
    expect(
      projectsScoped
        .getByRole("link", { name: "Documentación de Plataforma declarativa K3s" })
        .getAttribute("href"),
    ).toBe("https://docs.vukio.dev/k3s-platform");
    expect(
      projectsScoped
        .getByRole("link", { name: "Despliegue de Plataforma declarativa K3s" })
        .getAttribute("href"),
    ).toBe("https://status.vukio.dev");

    fireEvent.click(
      projectsScoped.getByRole("button", {
        name: "Ver todo (2)",
        description: "Proyectos personales",
      }),
    );
    expect(
      projectsScoped
        .getByRole("button", { name: "Mostrar destacados" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
    expect(
      projectsScoped
        .getAllByRole("article")
        .map(
          (card) => within(card).getByRole("heading", { level: 3 }).textContent,
        ),
    ).toEqual(["Plataforma declarativa K3s", "Prototipo histórico en C++"]);

    const activitiesScoped = within(
      screen.getByRole("region", { name: /Actividades, talleres y eventos/i }),
    );
    const collapsedActivityCards = activitiesScoped.getAllByRole("article");
    expect(
      collapsedActivityCards.map(
        (card) => within(card).getByRole("heading", { level: 3 }).textContent,
      ),
    ).toEqual(["Coordinación técnica continua", "Jornada inaugural destacada"]);
    expect(
      collapsedActivityCards.map((card) =>
        card.getAttribute("data-media-side"),
      ),
    ).toEqual(["left", "right"]);

    fireEvent.click(
      activitiesScoped.getByRole("button", {
        name: "Ver todo (3)",
        description: "Actividades, talleres y eventos",
      }),
    );
    const expandedActivityCards = activitiesScoped.getAllByRole("article");
    expect(
      expandedActivityCards.map(
        (card) => within(card).getByRole("heading", { level: 3 }).textContent,
      ),
    ).toEqual([
      "Coordinación técnica continua",
      "Seminario intermedio archivado",
      "Jornada inaugural destacada",
    ]);
    expect(
      expandedActivityCards.map((card) => card.getAttribute("data-media-side")),
    ).toEqual(["left", "right", "left"]);

    fireEvent.click(
      activitiesScoped.getByRole("button", { name: "Mostrar destacados" }),
    );
    await waitFor(() => {
      expect(
        activitiesScoped
          .getAllByRole("article")
          .map((card) => card.getAttribute("data-media-side")),
      ).toEqual(["left", "right"]);
    });

    const trajectoryScoped = within(
      screen.getByRole("region", {
        name: /Trayectoria académica y profesional/i,
      }),
    );
    expect(trajectoryScoped.getAllByRole("article")).toHaveLength(1);
    fireEvent.click(
      trajectoryScoped.getByRole("button", {
        name: "Ver todo (2)",
        description: "Trayectoria académica y profesional",
      }),
    );
    expect(
      trajectoryScoped.getByText("Experiencia profesional"),
    ).toBeDefined();
    expect(
      trajectoryScoped
        .getByRole("button", { name: "Mostrar destacados" })
        .getAttribute("aria-expanded"),
    ).toBe("true");

    // ADR 0001: expanded sections add no contact channels or extra primary radial.
    const allLinks = Array.from(firstRender.container.querySelectorAll("a"));
    expect(
      firstRender.container.querySelectorAll(".bg-accent-radial"),
    ).toHaveLength(0);
    for (const link of allLinks) {
      const href = link.getAttribute("href") ?? "";
      expect(href).not.toMatch(
        /^mailto:|^tel:|linkedin\.com|x\.com|twitter\.com|bsky\.app/i,
      );
      expect(href).not.toMatch(/^https?:\/\/(www\.)?github\.com\/[^/]+\/?$/i);
    }

    firstRender.unmount();

    const allFeaturedResult = createPortfolio({
      ...archiveResult.portfolio,
      activities: archiveResult.portfolio.activities.map((activity) => ({
        ...activity,
        featured: true,
      })),
    });
    expect(allFeaturedResult.ok).toBe(true);
    if (!allFeaturedResult.ok) return;

    render(<PortfolioSections portfolio={allFeaturedResult.portfolio} />);
    const allFeaturedActivities = within(
      screen.getByRole("region", { name: /Actividades, talleres y eventos/i }),
    );
    expect(allFeaturedActivities.getAllByRole("article")).toHaveLength(3);
    expect(allFeaturedActivities.queryByRole("button")).toBeNull();
  });
});
