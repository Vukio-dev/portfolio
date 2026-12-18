import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { BRAND_SPECIMEN_PORTFOLIO } from "@/app/(brand)/brand/portfolio-fixture";
import { PortfolioSections } from "@/app/_components/portfolio-sections";
import { loadPortfolio, loadPortfolios } from "@/app/portfolio-data";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "@/domain/locale";
import { createPortfolio } from "@/domain/portfolio";
import PortfolioLocaleLayout, {
  ensureStatic,
  generateMetadata,
  generateStaticParams,
  unstable_paramMatching,
} from "./layout";
import PortfolioPage from "./page";

async function renderPortfolioRoute(locale: string = "es") {
  return render(
    await PortfolioPage({
      params: Promise.resolve({ locale }),
      searchParams: Promise.resolve({}),
    }),
  );
}

describe("/[locale] production Portfolio route & CSV content tables (Seam 3)", () => {
  test("drives static /es and /en Portfolio routes from the central Locale registry with per-locale HTML shells and 404 rejection for unsupported locales", async () => {
    expect(SUPPORTED_LOCALES).toEqual(["es", "en"]);
    expect(DEFAULT_LOCALE).toBe("en");
    expect(generateStaticParams()).toEqual([{ locale: "es" }, { locale: "en" }]);
    expect(ensureStatic).toBe("navigation");
    expect(unstable_paramMatching).toEqual({ locale: "not-found" });

    for (const locale of SUPPORTED_LOCALES) {
      const html = renderToStaticMarkup(
        await PortfolioLocaleLayout({
          params: Promise.resolve({ locale }),
          children: <main>{locale}</main>,
        }),
      );
      const doc = new DOMParser().parseFromString(html, "text/html");

      expect(doc.documentElement.getAttribute("lang")).toBe(locale);
      expect(doc.documentElement.className).toContain("--font-red-hat-display");
      expect(doc.documentElement.className).toContain("--font-red-hat-mono");

      const themeScript = doc.head.querySelector("script");
      expect(themeScript).not.toBeNull();
      expect(themeScript!.innerHTML).toContain('localStorage.getItem("theme")');
      expect(themeScript!.innerHTML).toContain(
        "document.documentElement.dataset.theme",
      );
      expect(doc.body.querySelector(".ambient-backdrop")).not.toBeNull();

      const mounted = await renderPortfolioRoute(locale);
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: "Darío Martínez Kostyuk",
        }),
      ).toBeDefined();
      expect(screen.getAllByRole("region")).toHaveLength(4);
      mounted.unmount();
    }

    for (const unsupportedLocale of ["fr", "brand", "unknown"]) {
      await expect(
        PortfolioLocaleLayout({
          params: Promise.resolve({ locale: unsupportedLocale }),
          children: <main>Unsupported</main>,
        }),
      ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");

      await expect(
        PortfolioPage({
          params: Promise.resolve({ locale: unsupportedLocale }),
          searchParams: Promise.resolve({}),
        }),
      ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    }
  });

  test("generates localized SEO titles, descriptions, canonical URLs, hreflang alternates with x-default -> /en, and es_ES / en_US OpenGraph metadata", async () => {
    const esMetadata = await generateMetadata({
      params: Promise.resolve({ locale: "es" }),
    });
    expect(esMetadata.metadataBase?.toString()).toBe("https://vukio.dev/");
    expect(esMetadata.title).toEqual({
      default:
        "Darío Martínez Kostyuk (Vukio) — Ingeniería Informática, Rust, Kubernetes y Linux",
      template: "%s | Darío Martínez Kostyuk (Vukio)",
    });
    expect(esMetadata.description).toBe(
      "Portfolio de Darío Martínez Kostyuk (Vukio): Rust, Kubernetes, Linux e infraestructura.",
    );
    expect(esMetadata.alternates).toEqual({
      canonical: "/es",
      languages: {
        es: "/es",
        en: "/en",
        "x-default": "/en",
      },
    });
    expect(esMetadata.openGraph).toEqual({
      type: "website",
      locale: "es_ES",
      url: "https://vukio.dev/es",
      siteName: "Darío Martínez Kostyuk · vukio.dev",
      title:
        "Darío Martínez Kostyuk (Vukio) — Ingeniería Informática, Rust, Kubernetes y Linux",
      description:
        "Portfolio de Darío Martínez Kostyuk (Vukio): Rust, Kubernetes, Linux e infraestructura.",
    });

    const enMetadata = await generateMetadata({
      params: Promise.resolve({ locale: "en" }),
    });
    expect(enMetadata.metadataBase?.toString()).toBe("https://vukio.dev/");
    expect(enMetadata.title).toEqual({
      default:
        "Darío Martínez Kostyuk (Vukio) — Computer Engineering, Rust, Kubernetes & Linux",
      template: "%s | Darío Martínez Kostyuk (Vukio)",
    });
    expect(enMetadata.description).toBe(
      "Darío Martínez Kostyuk (Vukio)'s Portfolio: Rust, Kubernetes, Linux, and infrastructure.",
    );
    expect(enMetadata.alternates).toEqual({
      canonical: "/en",
      languages: {
        es: "/es",
        en: "/en",
        "x-default": "/en",
      },
    });
    expect(enMetadata.openGraph).toEqual({
      type: "website",
      locale: "en_US",
      url: "https://vukio.dev/en",
      siteName: "Darío Martínez Kostyuk · vukio.dev",
      title:
        "Darío Martínez Kostyuk (Vukio) — Computer Engineering, Rust, Kubernetes & Linux",
      description:
        "Darío Martínez Kostyuk (Vukio)'s Portfolio: Rust, Kubernetes, Linux, and infrastructure.",
    });

    await expect(
      generateMetadata({
        params: Promise.resolve({ locale: "fr" }),
      }),
    ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });
  test("seeds all five Spanish curriculum CSV tables without duplicating SalmorejoTech 2026 in Trajectory while keeping /brand isolated", () => {
    const portfolio = loadPortfolio("es");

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

    const featuredProjects = portfolio.projects.filter(
      (project) => project.featured,
    );
    expect(portfolio.projects.length).toBeGreaterThanOrEqual(
      featuredProjects.length,
    );
    expect(featuredProjects.map((project) => project.title)).toEqual([
      "K3s on RaspberryPi Homelab",
      "V-inder",
      "Zing",
    ]);
    expect(featuredProjects.map((p) => p.links.repositoryUrl)).toEqual([
      "https://github.com/Vukio-dev/k3sAndRpiSetup",
      "https://github.com/Vukio-dev/v_inder",
      "https://github.com/Vukio-dev/zing",
    ]);

    const featuredActivities = portfolio.activities.filter(
      (activity) => activity.featured,
    );
    expect(portfolio.activities.length).toBeGreaterThan(
      featuredActivities.length,
    );
    expect(featuredActivities).toHaveLength(6);
    expect(
      portfolio.activities.some((a) =>
        /secretar/i.test(`${a.id} ${a.title} ${a.role}`),
      ),
    ).toBe(false);

    const salmorejoViiiActivity = featuredActivities[0];
    expect(salmorejoViiiActivity?.title).toBe(
      "Organización del SalmorejoTech VIII",
    );
    expect(salmorejoViiiActivity?.imageSrc).toBeUndefined();
    expect(salmorejoViiiActivity?.startDate).toBe("2026");
    expect(salmorejoViiiActivity?.endDate).toBe("ongoing");
    expect(salmorejoViiiActivity?.featured).toBe(true);

    const photographedFeaturedActivities = featuredActivities.slice(1);
    expect(photographedFeaturedActivities).toHaveLength(5);
    for (const activity of photographedFeaturedActivities) {
      expect(activity.imageSrc).toBeTruthy();
      expect(activity.imageAlt).toBeTruthy();
    }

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

    expect(portfolio.certifications).toEqual([
      {
        id: "aptis-esol-c1",
        title: "Aptis ESOL International — Nivel C1",
        issuer: "British Council",
        category: "language",
        issuedDate: "11-12-2026",
        summary:
          "Acreditación oficial British Council Aptis Level 2 Certificate in ESOL International (MCER/CEFR C1, regulada por Ofqual). Nivel C1 global, con comprensión oral y lectora en C1 y expresión oral y escrita en B2.",
        documentSrc: undefined,
        credentialUrl: undefined,
        milestoneId: undefined,
        technologyIds: [],
        featured: true,
      },
    ]);
    for (const cert of portfolio.certifications) {
      expect(cert.summary).not.toMatch(/\b\d{8}[A-Z]\b/i);
    }

    expect(portfolio).not.toBe(BRAND_SPECIMEN_PORTFOLIO);
    expect(BRAND_SPECIMEN_PORTFOLIO.projects).toHaveLength(5);
  });

  test("renders frosted sticky navigation bar with Proyectos, Actividades, and Trayectoria anchors, theme toggle, and exclusive Linktree primary-radial CTA with zero mailto:, tel:, or personal social links", async () => {
    const { container } = await renderPortfolioRoute("es");

    const nav = screen.getByRole("navigation", {
      name: /Navegación principal/i,
    });
    const scopedNav = within(nav);

    expect(
      scopedNav.getByRole("link", { name: /vukio\.dev/i }).getAttribute("href"),
    ).toBe("/es");

    const sectionLinks = [
      "Proyectos",
      "Actividades",
      "Trayectoria",
      "Certificaciones",
    ].map((label) => scopedNav.getByRole("link", { name: label }));
    expect(sectionLinks.map((el) => el.getAttribute("href"))).toEqual([
      "#proyectos",
      "#actividades",
      "#trayectoria",
      "#certificaciones",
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

  test("raises primary Navbar inline links and mobile/tablet menu toggle breakpoint to lg, toggles dropdown with Escape and link click, and keeps public/certifications free of aptisC1.pdf", async () => {
    await renderPortfolioRoute("es");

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

  test("renders the Vukio opening hero with concentric 24px - 4px = 20px portrait frame, Spanish bio and technical interests, Córdoba, España metadata, secondary Ver CV (PDF · EN) link, and edge-faded Technologies marquee", async () => {
    const { container } = await renderPortfolioRoute("es");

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

  test("renders falling botanical cubes inside the Vukio hero header and disables them under prefers-reduced-motion: reduce", async () => {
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

      const normalMount = await renderPortfolioRoute("es");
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

      await renderPortfolioRoute("es");
      const reducedHeroHeader = screen
        .getByRole("heading", { level: 1, name: "Darío Martínez Kostyuk" })
        .closest("header");
      expect(reducedHeroHeader).not.toBeNull();
      expect(reducedHeroHeader!.querySelectorAll(".hero-cube")).toHaveLength(0);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  test("renders 01 · Proyectos (#proyectos) with flagship K3s architecture diagram, CSV Project cards in reverse chronological order, clean Spanish status labels, formatted periods, Milestone origin, Technologies, and direct repository links", async () => {
    await renderPortfolioRoute("es");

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
    expect(homelabDiagram.textContent).toContain("1 nodo · NVMe");
    expect(homelabDiagram.textContent).toContain("*.dominio");
    const homelabFigure = homelabDiagram.closest("figure");
    expect(homelabFigure).not.toBeNull();
    expect(homelabFigure!.querySelector("figcaption")).toBeNull();

    const vinderScoped = within(cards[1]!);
    expect(vinderScoped.getByText("Open-source")).toBeDefined();
    expect(vinderScoped.getByText("2026 — presente")).toBeDefined();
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

    const portfolio = loadPortfolio("es");
    expect(
      scoped.getByRole("button", {
        name: `Ver todo (${portfolio.projects.length})`,
      }),
    ).toBeDefined();
  });

  test("renders 02 · Actividades (#actividades) with leading editorial card for Organización del SalmorejoTech VIII and five concentric 28px - 16px = 12px photographed cards", async () => {
    await renderPortfolioRoute("es");

    const activitiesSection = screen.getByRole("region", {
      name: /Actividades, talleres y eventos/i,
    });
    expect(activitiesSection.getAttribute("id")).toBe("actividades");
    expect(activitiesSection.textContent).toContain("02 · Actividades");

    const scoped = within(activitiesSection);
    const cards = scoped.getAllByRole("article");
    expect(cards).toHaveLength(6);

    const titles = cards.map(
      (card) => within(card).getByRole("heading", { level: 3 }).textContent,
    );
    expect(titles).toEqual([
      "Organización del SalmorejoTech VIII",
      "Curso de Ingeniería de Producto y Arquitectura Agéntica. IPAA",
      "GitHub Dev Days",
      "SalmorejoTech VII",
      "SalmorejoTech VI",
      "SalmorejoTech V",
    ]);
    expect(
      scoped.queryByRole("heading", {
        name: /Secretaría y gestión académica/i,
      }),
    ).toBeNull();

    const editorialCard = cards[0]!;
    const editorialScoped = within(editorialCard);
    expect(editorialCard.style.getPropertyValue("--surface-radius")).toBe(
      "28px",
    );
    expect(editorialCard.style.getPropertyValue("--surface-padding")).toBe(
      "20px",
    );
    expect(editorialCard.getAttribute("data-media-side")).toBe("left");
    expect(editorialCard.querySelectorAll("img")).toHaveLength(0);
    expect(editorialCard.querySelector(".surface-inner")).toBeNull();
    expect(editorialScoped.getByText("Organización")).toBeDefined();
    expect(editorialScoped.getByText("Aula de Software Libre · UCO")).toBeDefined();
    expect(editorialScoped.getByText("2026 — presente")).toBeDefined();
    expect(
      editorialScoped
        .getByRole("link", {
          name: "Ver actividad: Organización del SalmorejoTech VIII",
        })
        .getAttribute("href"),
    ).toBe("https://salmorejo.tech/2027");

    for (const [offset, card] of cards.slice(1).entries()) {
      expect(card.style.getPropertyValue("--surface-radius")).toBe("28px");
      expect(card.style.getPropertyValue("--surface-padding")).toBe("16px");
      expect(card.style.getPropertyValue("--surface-inner-radius")).toBe(
        "12px",
      );
      expect(card.getAttribute("data-media-side")).toBe(
        offset % 2 === 0 ? "right" : "left",
      );
      const mediaFrame = card.querySelector(".surface-inner");
      expect(mediaFrame).not.toBeNull();
      expect(mediaFrame!.className).toContain("aspect-[16/10]");
      expect(card.querySelectorAll("img")).toHaveLength(1);
    }

    expect(within(cards[1]!).getByText("6 nov 2026 — presente")).toBeDefined();
    expect(within(cards[2]!).getByText("31 oct 2026")).toBeDefined();
    expect(within(cards[3]!).getByText("8 may 2026")).toBeDefined();
    expect(within(cards[4]!).getByText("9 may 2025")).toBeDefined();
    expect(within(cards[5]!).getByText("26 abr 2024")).toBeDefined();

    const portfolio = loadPortfolio("es");
    expect(
      scoped.getByRole("button", {
        name: `Ver todo (${portfolio.activities.length})`,
      }),
    ).toBeDefined();
  });

  test("renders 01 · Proyectos, 02 · Actividades, and 03 · Trayectoria in exact landmark order below the hero without duplicating SalmorejoTech 2026 in #trayectoria", async () => {
    await renderPortfolioRoute("es");

    const heroHeader = screen
      .getByRole("heading", { level: 1, name: "Darío Martínez Kostyuk" })
      .closest("header")!;
    const regions = screen.getAllByRole("region");
    expect(regions.map((region) => region.getAttribute("id"))).toEqual([
      "proyectos",
      "actividades",
      "trayectoria",
      "certificaciones",
    ]);
    expect(regions[0]!.textContent).toContain("01 · Proyectos");
    expect(regions[1]!.textContent).toContain("02 · Actividades");
    expect(regions[2]!.textContent).toContain("03 · Trayectoria");
    expect(regions[3]!.textContent).toContain("04 · Certificaciones");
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
    expect(ucoScoped.getByText("sep 2023 — presente")).toBeDefined();

    const salmorejoViiScoped = within(cards[3]!);
    expect(salmorejoViiScoped.getByText("Comunidad")).toBeDefined();
    expect(
      salmorejoViiScoped.getByText("Aula de Software Libre · UCO"),
    ).toBeDefined();
    expect(salmorejoViiScoped.getByText("sep 2025 — sep 2026")).toBeDefined();

    const aslSecretaryScoped = within(cards[4]!);
    expect(aslSecretaryScoped.getByText("Comunidad")).toBeDefined();
    expect(
      aslSecretaryScoped.getByText("Aula de Software Libre · UCO"),
    ).toBeDefined();
    expect(aslSecretaryScoped.getByText("sep 2024 — sep 2025")).toBeDefined();

    const portfolio = loadPortfolio("es");
    expect(
      within(regions[0]!).getByRole("button", {
        name: `Ver todo (${portfolio.projects.length})`,
      }),
    ).toBeDefined();
    expect(
      within(regions[1]!).getByRole("button", {
        name: `Ver todo (${portfolio.activities.length})`,
      }),
    ).toBeDefined();
    expect(
      scoped.getByRole("button", {
        name: `Ver todo (${portfolio.trajectory.milestones.length})`,
      }),
    ).toBeDefined();

    const certificationsSection = screen.getByRole("region", {
      name: /Certificaciones/i,
    });
    expect(certificationsSection.getAttribute("id")).toBe("certificaciones");
    expect(certificationsSection.textContent).not.toMatch(
      /\blanguage\b|\bcourse\b|\btechnical\b/,
    );

    const certsList = certificationsSection.querySelector(
      "#certificaciones-list",
    );
    expect(certsList).not.toBeNull();
    const certsListClasses = certsList!.className.split(/\s+/);
    expect(certsListClasses).toContain("grid");
    expect(certsListClasses).toContain("grid-cols-1");
    expect(certsListClasses).not.toContain("md:grid-cols-2");

    const certsScoped = within(certificationsSection);
    const certCards = certsScoped.getAllByRole("article");
    expect(certCards).toHaveLength(1);

    const aptisCard = certCards[0]!;
    const aptisScoped = within(aptisCard);
    expect(
      aptisScoped.getByRole("heading", {
        level: 3,
        name: "Aptis ESOL International — Nivel C1",
      }),
    ).toBeDefined();
    expect(aptisScoped.getByText("Idioma")).toBeDefined();
    expect(aptisScoped.getByText("British Council")).toBeDefined();
    expect(aptisScoped.getByText("11 dic 2026")).toBeDefined();
    expect(aptisCard.textContent).toContain("comprensión oral y lectora en C1");
    expect(aptisCard.textContent).not.toContain("177/200");
    expect(aptisCard.textContent).not.toMatch(/\b\d{8}[A-Z]\b/i);
    expect(aptisScoped.queryAllByRole("link")).toHaveLength(0);
    expect(aptisCard.querySelector("footer")).toBeNull();
  });

  test("supports inline Ver todo (N) disclosure across all three sections, recomputes visible Activity alternation when a mid-sequence item expands, preserves ADR 0001 channel rules, and omits the toggle when all items are featured", async () => {
    const base = loadPortfolio("es");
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
      certifications: base.certifications,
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

  test("renders 04 · Certificaciones with adaptive 1-vs-2+ grid, all three Spanish category labels, optional Milestone and Technology attribution, conditional PDF/verification proof links, and featured disclosure toggling", async () => {
    const base = loadPortfolio("es");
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
        ],
      },
      activities: [],
      projects: [],
      certifications: [
        {
          id: "aptis-esol-c1",
          title: "Aptis ESOL International — Nivel C1",
          issuer: "British Council",
          category: "language",
          issuedDate: "11-12-2026",
          summary: "Acreditación oficial CEFR C1 sin enlaces públicos.",
          featured: true,
        },
        {
          id: "cka-2026",
          title: "Certified Kubernetes Administrator",
          issuer: "Linux Foundation",
          category: "technical",
          issuedDate: "06-2026",
          summary: "Operación y resolución de incidencias en clústeres.",
          documentSrc: "/certifications/cka-2026.pdf",
          credentialUrl: "https://trainingportal.linuxfoundation.org/verify/cka",
          milestoneId: "uco-grado",
          technologyIds: ["kubernetes", "linux"],
          featured: false,
        },
        {
          id: "rust-systems-course",
          title: "Curso avanzado de programación de sistemas en Rust",
          issuer: "Universidad de Córdoba",
          category: "course",
          issuedDate: "02-2025",
          summary: "Diploma reglado en concurrencia y memoria segura.",
          documentSrc: "/certifications/rust-systems.pdf",
          technologyIds: ["rust"],
          featured: false,
        },
      ],
    });
    expect(archiveResult.ok).toBe(true);
    if (!archiveResult.ok) return;

    const firstRender = render(
      <PortfolioSections portfolio={archiveResult.portfolio} />,
    );

    const certsSection = screen.getByRole("region", {
      name: /Certificaciones/i,
    });
    const scoped = within(certsSection);
    const list = certsSection.querySelector("#certificaciones-list");
    expect(list).not.toBeNull();

    // 1 visible featured card -> single-column full-width, no footer border
    expect(scoped.getAllByRole("article")).toHaveLength(1);
    expect(list!.className.split(/\s+/)).toContain("grid-cols-1");
    expect(list!.className.split(/\s+/)).not.toContain("md:grid-cols-2");

    const aptisCard = scoped.getAllByRole("article")[0]!;
    expect(aptisCard.querySelector(".border-t")).toBeNull();
    expect(within(aptisCard).queryAllByRole("link")).toHaveLength(0);
    expect(within(aptisCard).queryByText(/Hito:/i)).toBeNull();

    const toggle = scoped.getByRole("button", {
      name: "Ver todo (3)",
      description: "Certificaciones y acreditaciones",
    });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBe("certificaciones-list");

    // Expand -> 3 visible cards, adaptive md:grid-cols-2 activates
    fireEvent.click(toggle);
    expect(
      scoped
        .getByRole("button", { name: "Mostrar destacados" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
    expect(list!.className.split(/\s+/)).toContain("md:grid-cols-2");

    const expandedCards = scoped.getAllByRole("article");
    expect(expandedCards).toHaveLength(3);
    expect(scoped.getByText("Idioma")).toBeDefined();
    expect(scoped.getByText("Certificación técnica")).toBeDefined();
    expect(scoped.getByText("Curso")).toBeDefined();
    expect(within(expandedCards[0]!).getByText("11 dic 2026")).toBeDefined();
    expect(within(expandedCards[1]!).getByText("jun 2026")).toBeDefined();
    expect(within(expandedCards[2]!).getByText("feb 2025")).toBeDefined();

    // Technical card with Milestone, Technologies, PDF, and verification URL
    const ckaCard = expandedCards[1]!;
    const ckaScoped = within(ckaCard);
    expect(ckaCard.querySelector(".border-t")).not.toBeNull();
    expect(
      ckaScoped.getByText("Hito: Grado en Ingeniería Informática"),
    ).toBeDefined();
    expect(ckaScoped.getByText("Kubernetes")).toBeDefined();
    expect(ckaScoped.getByText("Linux")).toBeDefined();

    const ckaPdfLink = ckaScoped.getByRole("link", {
      name: "Ver certificado (PDF) de Certified Kubernetes Administrator",
    });
    expect(ckaPdfLink.textContent).toBe("Ver certificado (PDF)");
    expect(ckaPdfLink.getAttribute("href")).toBe("/certifications/cka-2026.pdf");
    expect(ckaPdfLink.getAttribute("target")).toBe("_blank");
    expect(ckaPdfLink.getAttribute("rel")).toBe("noopener noreferrer");

    const ckaVerifyLink = ckaScoped.getByRole("link", {
      name: "Verificar credencial de Certified Kubernetes Administrator",
    });
    expect(ckaVerifyLink.textContent).toBe("Verificar credencial");
    expect(ckaVerifyLink.getAttribute("href")).toBe(
      "https://trainingportal.linuxfoundation.org/verify/cka",
    );
    expect(ckaVerifyLink.getAttribute("target")).toBe("_blank");
    expect(ckaVerifyLink.getAttribute("rel")).toBe("noopener noreferrer");

    // Course card with PDF and Technology but no verification URL or Milestone
    const courseCard = expandedCards[2]!;
    const courseScoped = within(courseCard);
    expect(courseScoped.getByText("Rust")).toBeDefined();
    expect(courseScoped.queryByText(/Hito:/i)).toBeNull();
    expect(
      courseScoped.getByRole("link", {
        name: "Ver certificado (PDF) de Curso avanzado de programación de sistemas en Rust",
      }),
    ).toBeDefined();
    expect(
      courseScoped.queryByRole("link", { name: /Verificar credencial/i }),
    ).toBeNull();

    // Collapse back to 1 visible featured card -> md:grid-cols-2 removed
    fireEvent.click(scoped.getByRole("button", { name: "Mostrar destacados" }));
    await waitFor(() => {
      expect(scoped.getAllByRole("article")).toHaveLength(1);
    });
    expect(list!.className.split(/\s+/)).not.toContain("md:grid-cols-2");

    firstRender.unmount();

    // All featured (2+ cards) -> md:grid-cols-2 immediately and disclosure button omitted
    const allFeaturedResult = createPortfolio({
      ...archiveResult.portfolio,
      certifications: archiveResult.portfolio.certifications
        .slice(0, 2)
        .map((certification) => ({ ...certification, featured: true })),
    });
    expect(allFeaturedResult.ok).toBe(true);
    if (!allFeaturedResult.ok) return;

    render(<PortfolioSections portfolio={allFeaturedResult.portfolio} />);
    const allFeaturedSection = screen.getByRole("region", {
      name: /Certificaciones/i,
    });
    const allFeaturedScoped = within(allFeaturedSection);
    expect(allFeaturedScoped.getAllByRole("article")).toHaveLength(2);
    expect(
      allFeaturedSection
        .querySelector("#certificaciones-list")!
        .className.split(/\s+/),
    ).toContain("md:grid-cols-2");
    expect(allFeaturedScoped.queryByRole("button")).toBeNull();
  });

  test("enforces 1:1 structural parity and proper-noun policy across es and en catalogs via loadPortfolios()", () => {
    const portfolios = loadPortfolios();
    const { es, en } = portfolios;

    expect(Object.isFrozen(portfolios)).toBe(true);
    expect(Object.isFrozen(es)).toBe(true);
    expect(Object.isFrozen(en)).toBe(true);

    // Shared universal Technologies table
    expect(en.technologies).toEqual(es.technologies);
    expect(en.technologies).toHaveLength(30);

    // Shared structural profile fields, localized English copy
    expect(en.vukio).toMatchObject({
      fullName: es.vukio.fullName,
      alias: es.vukio.alias,
      domain: es.vukio.domain,
      cvUrl: es.vukio.cvUrl,
      portraitSrc: es.vukio.portraitSrc,
      location: "Córdoba, Spain",
    });
    expect(en.vukio.headline).not.toBe(es.vukio.headline);
    expect(en.vukio.bio).not.toBe(es.vukio.bio);
    expect(en.vukio.portraitAlt).not.toBe(es.vukio.portraitAlt);
    expect(en.vukio.bio).toMatch(/Rust/);
    expect(en.vukio.bio).toMatch(/K3s/);
    expect(en.vukio.bio).toContain("University of Córdoba (UCO)");
    expect(en.vukio.bio).toContain("Aula de Software Libre");
    expect(en.vukio.bio).toContain("SalmorejoTech 2026");

    // 1:1 counts & identical reverse-chronological ordering across all 4 collections
    expect(es.projects).toHaveLength(5);
    expect(en.projects).toHaveLength(5);
    expect(en.projects.map((p) => p.id)).toEqual(es.projects.map((p) => p.id));
    for (let i = 0; i < es.projects.length; i += 1) {
      const esItem = es.projects[i]!;
      const enItem = en.projects[i]!;
      expect(enItem.status).toBe(esItem.status);
      expect(enItem.startDate).toBe(esItem.startDate);
      expect(enItem.endDate).toBe(esItem.endDate);
      expect(enItem.technologyIds).toEqual(esItem.technologyIds);
      expect(enItem.milestoneId).toBe(esItem.milestoneId);
      expect(enItem.links).toEqual(esItem.links);
      expect(enItem.featured).toBe(esItem.featured);
      expect(enItem.summary).not.toBe(esItem.summary);
    }
    expect(en.projects.map((p) => p.title)).toEqual([
      "K3s on RaspberryPi Homelab",
      "V-inder",
      "V_name_generator",
      "Jellyload",
      "Zing",
    ]);

    expect(es.activities).toHaveLength(24);
    expect(en.activities).toHaveLength(24);
    expect(en.activities.map((a) => a.id)).toEqual(
      es.activities.map((a) => a.id),
    );
    const allowedEnglishRoles = new Set([
      "Attendee",
      "Speaker",
      "Organizer",
      "Organizer / Speaker",
    ]);
    for (let i = 0; i < es.activities.length; i += 1) {
      const esItem = es.activities[i]!;
      const enItem = en.activities[i]!;
      expect(enItem.startDate).toBe(esItem.startDate);
      expect(enItem.endDate).toBe(esItem.endDate);
      expect(enItem.imageSrc).toBe(esItem.imageSrc);
      expect(Boolean(enItem.imageAlt)).toBe(Boolean(enItem.imageSrc));
      expect(enItem.url).toBe(esItem.url);
      expect(enItem.milestoneId).toBe(esItem.milestoneId);
      expect(enItem.technologyIds).toEqual(esItem.technologyIds);
      expect(enItem.featured).toBe(esItem.featured);
      expect(enItem.summary).not.toBe(esItem.summary);
      expect(allowedEnglishRoles.has(enItem.role)).toBe(true);
    }
    const enActivityTitles = en.activities.map((a) => a.title);
    for (const preservedEvent of [
      "SalmorejoTech V",
      "SalmorejoTech VI",
      "SalmorejoTech VII",
      "Córdoba Playfest",
      "New Gaming Experience V",
      "GitHub Dev Days",
      "Hacktober Week 2023",
      "Hacktober Week 2024",
    ]) {
      expect(enActivityTitles).toContain(preservedEvent);
    }

    expect(es.trajectory.milestones).toHaveLength(10);
    expect(en.trajectory.milestones).toHaveLength(10);
    expect(en.trajectory.milestones.map((m) => m.id)).toEqual(
      es.trajectory.milestones.map((m) => m.id),
    );
    for (let i = 0; i < es.trajectory.milestones.length; i += 1) {
      const esItem = es.trajectory.milestones[i]!;
      const enItem = en.trajectory.milestones[i]!;
      expect(enItem.category).toBe(esItem.category);
      expect(enItem.startDate).toBe(esItem.startDate);
      expect(enItem.endDate).toBe(esItem.endDate);
      expect(enItem.featured).toBe(esItem.featured);
      expect(enItem.title).not.toBe(esItem.title);
      expect(enItem.summary).not.toBe(esItem.summary);
    }
    const enMilestoneText = en.trajectory.milestones
      .map((m) => `${m.title} ${m.organization} ${m.summary}`)
      .join(" ");
    for (const organ of [
      "University of Córdoba (UCO)",
      "School of Engineering (EPSC)",
      "Student Council of EPSC (CEEPS)",
      "School Board",
      "Aula de Software Libre",
    ]) {
      expect(enMilestoneText).toContain(organ);
    }

    expect(es.certifications).toHaveLength(1);
    expect(en.certifications).toHaveLength(1);
    expect(en.certifications[0]).toMatchObject({
      id: "aptis-esol-c1",
      title: "Aptis ESOL International — C1 Level",
      issuer: "British Council",
      category: "language",
      issuedDate: "11-12-2026",
      documentSrc: undefined,
      credentialUrl: undefined,
      milestoneId: undefined,
      technologyIds: [],
      featured: true,
    });
    expect(en.certifications[0]?.summary).not.toBe(
      es.certifications[0]?.summary,
    );
    expect(en.certifications[0]?.summary).not.toMatch(/\b\d{8}[A-Z]\b/i);
    expect(en.certifications[0]?.summary).not.toContain("177/200");
  });

  test("renders /en route with localized UI chrome, section hashes, homelab diagram, English catalog, shared assets/URLs, and ADR 0001 link invariants", async () => {
    const { container } = await renderPortfolioRoute("en");

    // Navbar on /en
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const scopedNav = within(nav);
    expect(
      scopedNav.getByRole("link", { name: /vukio\.dev/i }).getAttribute("href"),
    ).toBe("/en");
    const enNavLinks = [
      "Projects",
      "Activities",
      "Trajectory",
      "Certifications",
    ].map((label) => scopedNav.getByRole("link", { name: label }));
    expect(enNavLinks.map((el) => el.getAttribute("href"))).toEqual([
      "#projects",
      "#activities",
      "#trajectory",
      "#certifications",
    ]);
    expect(
      scopedNav.getByRole("button", { name: "Toggle dark mode" }),
    ).toBeDefined();
    const enMenuButton = scopedNav.getByRole("button", { name: "Open menu" });
    fireEvent.click(enMenuButton);
    expect(enMenuButton.getAttribute("aria-label")).toBe("Close menu");
    fireEvent.click(enMenuButton);
    expect(enMenuButton.getAttribute("aria-label")).toBe("Open menu");

    const enCta = scopedNav.getByRole("link", { name: /^Socials & contact$/i });
    expect(enCta.getAttribute("href")).toBe("https://linktree.vukio.dev");
    expect(container.querySelectorAll(".bg-accent-radial")).toHaveLength(1);
    expect(nav.querySelectorAll(".bg-accent-radial")).toHaveLength(1);

    // Hero
    const heroHeader = screen
      .getByRole("heading", { level: 1, name: "Darío Martínez Kostyuk" })
      .closest("header")!;
    const scopedHero = within(heroHeader);
    expect(scopedHero.getByText("Córdoba, Spain")).toBeDefined();
    expect(
      scopedHero.getByText(
        "Computer Engineering Student · Rust, Kubernetes & Linux",
      ),
    ).toBeDefined();
    expect(
      scopedHero
        .getByRole("img", { name: /Portrait of Darío Martínez Kostyuk/i })
        .getAttribute("src"),
    ).toContain("dario-asl.jpg");
    expect(
      scopedHero
        .getByRole("link", { name: /^View CV \(PDF\)$/i })
        .getAttribute("href"),
    ).toBe("/darioMartinezKostyukCV.pdf");
    expect(scopedHero.getByText("Technologies")).toBeDefined();
    expect(
      scopedHero.getByText("Systems · Cloud-native · Open source"),
    ).toBeDefined();
    expect(
      scopedHero.getByRole("list", { name: "Technologies" }),
    ).toBeDefined();

    // Landmark order & localized section IDs
    const regions = screen.getAllByRole("region");
    expect(regions.map((region) => region.getAttribute("id"))).toEqual([
      "projects",
      "activities",
      "trajectory",
      "certifications",
    ]);
    expect(regions[0]!.textContent).toContain("01 · Projects");
    expect(regions[1]!.textContent).toContain("02 · Activities");
    expect(regions[2]!.textContent).toContain("03 · Trajectory");
    expect(regions[3]!.textContent).toContain("04 · Certifications");

    // Projects (featured + expanded all 5)
    const projectsSection = screen.getByRole("region", {
      name: /Personal projects/i,
    });
    const projectsScoped = within(projectsSection);
    const featuredProjectCards = projectsScoped.getAllByRole("article");
    expect(
      featuredProjectCards.map(
        (card) => within(card).getByRole("heading", { level: 3 }).textContent,
      ),
    ).toEqual(["K3s on RaspberryPi Homelab", "V-inder", "Zing"]);
    expect(projectsSection.textContent).toContain(
      "Step-by-step documentation on building my bare-metal Kubernetes (K3s) homelab",
    );

    const homelabScoped = within(featuredProjectCards[0]!);
    expect(homelabScoped.getByText("Self-hosted")).toBeDefined();
    expect(homelabScoped.getByText("2025 — present")).toBeDefined();
    expect(
      within(featuredProjectCards[1]!).getByText("2026 — present"),
    ).toBeDefined();
    expect(within(featuredProjectCards[2]!).getByText("2025")).toBeDefined();
    expect(
      homelabScoped
        .getByRole("link", {
          name: "Repository for K3s on RaspberryPi Homelab",
        })
        .getAttribute("href"),
    ).toBe("https://github.com/Vukio-dev/k3sAndRpiSetup");
    const homelabDiagram = homelabScoped.getByRole("img", {
      name: /K3s homelab architecture on Raspberry Pi 5/i,
    });
    expect(homelabDiagram.textContent).toContain("1 node · NVMe");
    expect(homelabDiagram.textContent).toContain("*.domain");
    expect(homelabDiagram.textContent).not.toContain("1 nodo · NVMe");
    expect(homelabDiagram.textContent).not.toContain("*.dominio");

    fireEvent.click(
      projectsScoped.getByRole("button", { name: "View all (5)" }),
    );
    expect(
      projectsScoped
        .getByRole("button", { name: "Show featured" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
    expect(
      projectsScoped
        .getAllByRole("article")
        .map(
          (card) => within(card).getByRole("heading", { level: 3 }).textContent,
        ),
    ).toEqual([
      "K3s on RaspberryPi Homelab",
      "V-inder",
      "V_name_generator",
      "Jellyload",
      "Zing",
    ]);

    // Activities (featured 6 + expanded all 24)
    const activitiesSection = screen.getByRole("region", {
      name: /Activities, workshops & events/i,
    });
    const activitiesScoped = within(activitiesSection);
    const featuredActivityCards = activitiesScoped.getAllByRole("article");
    expect(
      featuredActivityCards.map(
        (card) => within(card).getByRole("heading", { level: 3 }).textContent,
      ),
    ).toEqual([
      "Organizing SalmorejoTech VIII",
      "Product Engineering & Agentic Architecture Course (IPAA)",
      "GitHub Dev Days",
      "SalmorejoTech VII",
      "SalmorejoTech VI",
      "SalmorejoTech V",
    ]);
    expect(within(featuredActivityCards[0]!).getByText("Organizer")).toBeDefined();
    expect(
      within(featuredActivityCards[0]!).getByText("2026 — present"),
    ).toBeDefined();
    expect(
      within(featuredActivityCards[1]!).getByText("6 Nov 2026 — present"),
    ).toBeDefined();
    expect(
      within(featuredActivityCards[3]!).getByText("8 May 2026"),
    ).toBeDefined();
    expect(
      within(featuredActivityCards[0]!)
        .getByRole("link", {
          name: "View activity: Organizing SalmorejoTech VIII",
        })
        .getAttribute("href"),
    ).toBe("https://salmorejo.tech/2027");
    for (const card of featuredActivityCards.slice(1)) {
      const img = within(card).getByRole("img");
      expect(img.getAttribute("alt")).toMatch(/^Photo /);
    }

    fireEvent.click(
      activitiesScoped.getByRole("button", { name: "View all (24)" }),
    );
    expect(
      activitiesScoped.getByRole("button", { name: "Show featured" }),
    ).toBeDefined();
    const allActivityTitles = activitiesScoped
      .getAllByRole("article")
      .map(
        (card) => within(card).getByRole("heading", { level: 3 }).textContent,
      );
    expect(allActivityTitles).toHaveLength(24);
    expect(allActivityTitles).toContain("Learning GitHub");
    expect(allActivityTitles).toContain("Visual Studio Code Workshop");
    expect(allActivityTitles).toContain("GDB Workshop");
    expect(allActivityTitles).toContain("Python Discord Bots Workshop");
    const learningGithubCard = activitiesScoped
      .getByRole("heading", { level: 3, name: "Learning GitHub" })
      .closest("article")!;
    expect(within(learningGithubCard).getByText("9 Oct 2023")).toBeDefined();
    const hacktober2023Card = activitiesScoped
      .getByRole("heading", { level: 3, name: "Hacktober Week 2023" })
      .closest("article")!;
    expect(
      within(hacktober2023Card).getByText("23 Oct 2023 — 27 Oct 2023"),
    ).toBeDefined();

    // Milestones (featured 5 + expanded all 10)
    const trajectorySection = screen.getByRole("region", {
      name: /Academic & professional trajectory/i,
    });
    const trajectoryScoped = within(trajectorySection);
    expect(
      trajectoryScoped
        .getAllByRole("article")
        .map(
          (card) => within(card).getByRole("heading", { level: 3 }).textContent,
        ),
    ).toEqual([
      "Bachelor's Degree in Computer Engineering (Computing Specialization)",
      "Standing Committee Member of the Student Council of EPSC",
      "School Board Member at EPSC",
      "Coordinator of SalmorejoTech VII",
      "Secretary of Aula de Software Libre",
    ]);
    expect(trajectoryScoped.getByText("Academic education")).toBeDefined();
    expect(trajectoryScoped.getAllByText("Community").length).toBeGreaterThan(0);
    expect(trajectoryScoped.getByText("Sep 2023 — present")).toBeDefined();
    expect(trajectoryScoped.getByText("Sep 2025 — Sep 2026")).toBeDefined();
    expect(trajectoryScoped.getByText("Sep 2024 — Sep 2025")).toBeDefined();
    expect(
      trajectoryScoped.getByText("University of Córdoba (UCO)"),
    ).toBeDefined();
    expect(
      trajectoryScoped.getByText("Student Council of EPSC (CEEPS) · UCO"),
    ).toBeDefined();
    expect(
      trajectoryScoped.getByText("School of Engineering (EPSC) · UCO"),
    ).toBeDefined();
    fireEvent.click(
      trajectoryScoped.getByRole("button", { name: "View all (10)" }),
    );
    expect(trajectoryScoped.getAllByRole("article")).toHaveLength(10);

    // Certification
    const certificationsSection = screen.getByRole("region", {
      name: /Certifications & accreditations/i,
    });
    expect(
      certificationsSection.querySelector("#certifications-list"),
    ).not.toBeNull();
    const certsScoped = within(certificationsSection);
    expect(
      certsScoped.getByRole("heading", {
        level: 3,
        name: "Aptis ESOL International — C1 Level",
      }),
    ).toBeDefined();
    expect(certsScoped.getByText("Language")).toBeDefined();
    expect(certsScoped.getByText("British Council")).toBeDefined();
    expect(certsScoped.getByText("11 Dec 2026")).toBeDefined();
    expect(certificationsSection.textContent).toContain("CEFR C1");
    expect(certificationsSection.textContent).not.toContain("177/200");

    // Anti-skill-bar & ADR 0001 invariants across the expanded /en page
    const mainText = screen.getByRole("main").textContent ?? "";
    expect(mainText).not.toMatch(/\b\d{2}-\d{2}-\d{4}\b|\b\d{2}-\d{4}\b/);
    expect(mainText).not.toMatch(/[★☆⭐]/u);
    expect(mainText).not.toMatch(
      /\b\d+(?:\.\d+)?\s*%|\b\d+\s*\/\s*(?:5|10|100)\b/,
    );
    const allLinks = Array.from(container.querySelectorAll("a"));
    expect(
      allLinks.filter(
        (link) => link.getAttribute("href") === "https://linktree.vukio.dev",
      ),
    ).toHaveLength(1);
    for (const link of allLinks) {
      const href = link.getAttribute("href") ?? "";
      expect(href).not.toMatch(
        /^mailto:|^tel:|linkedin\.com|x\.com|twitter\.com|bsky\.app/i,
      );
      expect(href).not.toMatch(/^https?:\/\/(www\.)?github\.com\/[^/]+\/?$/i);
    }
  });

  test("localizes English card labels, Milestone/Origin prefixes, categories, and accessible aria-labels across all Project, Activity, Milestone, and Certification variants", () => {
    const base = loadPortfolio("en");
    const fixtureResult = createPortfolio({
      vukio: base.vukio,
      technologies: base.technologies,
      trajectory: {
        milestones: [
          {
            id: "uco-degree",
            title: "Bachelor's Degree in Computer Engineering",
            organization: "University of Córdoba (UCO)",
            category: "academic",
            startDate: "09-2023",
            endDate: "ongoing",
            summary: "Undergraduate systems and computing education.",
            featured: true,
          },
          {
            id: "linux-internship",
            title: "Linux Systems Engineering Intern",
            organization: "University Networking Lab",
            category: "experience",
            startDate: "06-2024",
            endDate: "05-2025",
            summary: "Automated deployment and node operations.",
            featured: true,
          },
        ],
      },
      activities: [
        {
          id: "act-linked",
          title: "Linux Containers Workshop",
          role: "Speaker",
          organization: "Aula de Software Libre · UCO",
          startDate: "2025",
          summary: "Hands-on rootless containers session.",
          url: "https://example.org/workshop",
          milestoneId: "uco-degree",
          technologyIds: ["linux"],
          featured: true,
        },
      ],
      projects: [
        {
          id: "proj-all-links",
          title: "Declarative K3s Platform",
          summary: "Self-hosted cluster with docs and status page.",
          status: "production",
          startDate: "2025",
          endDate: "ongoing",
          technologyIds: ["kubernetes"],
          milestoneId: "uco-degree",
          links: {
            repositoryUrl: "https://github.com/Vukio-dev/k3s-platform",
            documentationUrl: "https://docs.vukio.dev/k3s-platform",
            deploymentUrl: "https://status.vukio.dev",
          },
          featured: true,
        },
      ],
      certifications: [
        {
          id: "cka-2026",
          title: "Certified Kubernetes Administrator",
          issuer: "Linux Foundation",
          category: "technical",
          issuedDate: "06-2026",
          summary: "Cluster operations and troubleshooting.",
          documentSrc: "/certifications/cka-2026.pdf",
          credentialUrl: "https://trainingportal.linuxfoundation.org/verify/cka",
          milestoneId: "uco-degree",
          technologyIds: ["kubernetes"],
          featured: true,
        },
        {
          id: "rust-course",
          title: "Advanced Rust Systems Course",
          issuer: "University of Córdoba",
          category: "course",
          issuedDate: "02-2025",
          summary: "Structured concurrency and memory safety diploma.",
          featured: true,
        },
      ],
    });
    expect(fixtureResult.ok).toBe(true);
    if (!fixtureResult.ok) return;

    render(<PortfolioSections portfolio={fixtureResult.portfolio} locale="en" />);

    const projectsScoped = within(
      screen.getByRole("region", { name: /Personal projects/i }),
    );
    expect(projectsScoped.getByText("On Production")).toBeDefined();
    expect(projectsScoped.getByText("2025 — present")).toBeDefined();
    expect(
      projectsScoped.getByText(
        "Origin: Bachelor's Degree in Computer Engineering · University of Córdoba (UCO)",
      ),
    ).toBeDefined();
    expect(
      projectsScoped.getByRole("link", {
        name: "Repository for Declarative K3s Platform",
      }).textContent,
    ).toBe("Repository");
    expect(
      projectsScoped.getByRole("link", {
        name: "Documentation for Declarative K3s Platform",
      }).textContent,
    ).toBe("Documentation");
    expect(
      projectsScoped.getByRole("link", {
        name: "Deployment for Declarative K3s Platform",
      }).textContent,
    ).toBe("Deployment");

    const activitiesScoped = within(
      screen.getByRole("region", { name: /Activities, workshops & events/i }),
    );
    expect(activitiesScoped.getByText("2025")).toBeDefined();
    expect(
      activitiesScoped.getByText(
        "Milestone: Bachelor's Degree in Computer Engineering",
      ),
    ).toBeDefined();
    expect(
      activitiesScoped.getByRole("link", {
        name: "View activity: Linux Containers Workshop",
      }).textContent,
    ).toBe("View activity");

    const trajectoryScoped = within(
      screen.getByRole("region", { name: /Academic & professional trajectory/i }),
    );
    expect(trajectoryScoped.getByText("Academic education")).toBeDefined();
    expect(trajectoryScoped.getByText("Professional experience")).toBeDefined();
    expect(trajectoryScoped.getByText("Sep 2023 — present")).toBeDefined();
    expect(trajectoryScoped.getByText("Jun 2024 — May 2025")).toBeDefined();

    const certsScoped = within(
      screen.getByRole("region", { name: /Certifications & accreditations/i }),
    );
    expect(certsScoped.getByText("Technical certification")).toBeDefined();
    expect(certsScoped.getByText("Course")).toBeDefined();
    expect(certsScoped.getByText("Jun 2026")).toBeDefined();
    expect(certsScoped.getByText("Feb 2025")).toBeDefined();
    expect(
      certsScoped.getByText(
        "Milestone: Bachelor's Degree in Computer Engineering",
      ),
    ).toBeDefined();
    expect(
      certsScoped.getByRole("link", {
        name: "View certificate (PDF) for Certified Kubernetes Administrator",
      }).textContent,
    ).toBe("View certificate (PDF)");
    expect(
      certsScoped.getByRole("link", {
        name: "Verify credential for Certified Kubernetes Administrator",
      }).textContent,
    ).toBe("Verify credential");
  });

  test("renders concentric ES / EN Navbar switcher with aria-current, bidirectional section #hash mapping, and NEXT_LOCALE cookie persistence on activation", async () => {
    const cookieDescriptor = Object.getOwnPropertyDescriptor(
      Document.prototype,
      "cookie",
    );
    const cookieWrites: string[] = [];
    const cookieSpy = vi
      .spyOn(document, "cookie", "set")
      .mockImplementation((value: string) => {
        cookieWrites.push(value);
        cookieDescriptor?.set?.call(document, value);
      });

    try {
      // 1. /es with no active hash
      window.location.hash = "";
      const esMount = await renderPortfolioRoute("es");
      const esNav = screen.getByRole("navigation", {
        name: "Navegación principal",
      });
      const esSwitcher = within(esNav).getByRole("group", {
        name: "Selector de idioma",
      });

      const switcherClasses = esSwitcher.className.split(/\s+/);
      expect(switcherClasses).toContain("rounded-[10px]");
      expect(switcherClasses).toContain("p-0.5");
      expect(switcherClasses).toContain("bg-surface-2");
      expect(switcherClasses).toContain("border-border-default");
      expect(switcherClasses.some((c) => c.startsWith("shadow-"))).toBe(false);

      const esLinkOnEs = within(esSwitcher).getByRole("link", { name: "ES" });
      const enLinkOnEs = within(esSwitcher).getByRole("link", { name: "EN" });
      expect(esLinkOnEs.getAttribute("aria-current")).toBe("page");
      expect(enLinkOnEs.getAttribute("aria-current")).toBeNull();
      expect(esLinkOnEs.className.split(/\s+/)).toContain("rounded-[8px]");
      expect(enLinkOnEs.className.split(/\s+/)).toContain("rounded-[8px]");
      expect(esLinkOnEs.getAttribute("href")).toBe("/es");
      expect(enLinkOnEs.getAttribute("href")).toBe("/en");

      // 2. Hash mapping on /es across all four section slugs + unknown hash fallback
      const esToEnPairs: ReadonlyArray<readonly [string, string]> = [
        ["#proyectos", "#projects"],
        ["#actividades", "#activities"],
        ["#trayectoria", "#trajectory"],
        ["#certificaciones", "#certifications"],
      ];
      for (const [esHash, enHash] of esToEnPairs) {
        window.location.hash = esHash;
        fireEvent(window, new HashChangeEvent("hashchange"));
        expect(enLinkOnEs.getAttribute("href")).toBe(`/en${enHash}`);
        expect(esLinkOnEs.getAttribute("href")).toBe(`/es${esHash}`);
      }

      window.location.hash = "#unknown-fragment";
      fireEvent(window, new HashChangeEvent("hashchange"));
      expect(enLinkOnEs.getAttribute("href")).toBe("/en");

      // 3. Activation writes NEXT_LOCALE=en cookie with required attributes
      window.location.hash = "#trayectoria";
      fireEvent(window, new HashChangeEvent("hashchange"));
      fireEvent.click(enLinkOnEs);
      expect(cookieWrites).toContain(
        "NEXT_LOCALE=en; Path=/; Max-Age=31536000; SameSite=Lax",
      );
      expect(document.cookie).toContain("NEXT_LOCALE=en");

      esMount.unmount();

      // 4. /en initialized with an active English section hash on mount
      window.location.hash = "#certifications";
      const enMount = await renderPortfolioRoute("en");
      const enNav = screen.getByRole("navigation", {
        name: "Main navigation",
      });
      const enSwitcher = within(enNav).getByRole("group", {
        name: "Language switcher",
      });

      const esLinkOnEn = within(enSwitcher).getByRole("link", { name: "ES" });
      const enLinkOnEn = within(enSwitcher).getByRole("link", { name: "EN" });
      expect(enLinkOnEn.getAttribute("aria-current")).toBe("page");
      expect(esLinkOnEn.getAttribute("aria-current")).toBeNull();
      expect(esLinkOnEn.getAttribute("href")).toBe("/es#certificaciones");
      expect(enLinkOnEn.getAttribute("href")).toBe("/en#certifications");

      const enToEsPairs: ReadonlyArray<readonly [string, string]> = [
        ["#projects", "#proyectos"],
        ["#activities", "#actividades"],
        ["#trajectory", "#trayectoria"],
        ["#certifications", "#certificaciones"],
      ];
      for (const [enHash, esHash] of enToEsPairs) {
        window.location.hash = enHash;
        fireEvent(window, new HashChangeEvent("hashchange"));
        expect(esLinkOnEn.getAttribute("href")).toBe(`/es${esHash}`);
      }

      fireEvent.click(esLinkOnEn);
      expect(cookieWrites).toContain(
        "NEXT_LOCALE=es; Path=/; Max-Age=31536000; SameSite=Lax",
      );
      expect(document.cookie).toContain("NEXT_LOCALE=es");

      enMount.unmount();
    } finally {
      cookieSpy.mockRestore();
      window.location.hash = "";
      document.cookie = "NEXT_LOCALE=; Path=/; Max-Age=0; SameSite=Lax";
    }
  });
});
