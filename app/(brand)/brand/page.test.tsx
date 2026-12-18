import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { renderToStaticMarkup } from "react-dom/server";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import nextConfig from "@/next.config";
import BrandLayout, {
  ensureStatic,
  metadata as brandLayoutMetadata,
} from "./layout";
import BrandSpecimenPage, { metadata as brandPageMetadata } from "./page";

describe("/brand living specimen (Seam 1)", () => {
  test("presents Darío Martínez Kostyuk, his portrait photo, and the vukio.dev signature in Spanish without Linktree V-tree graphics", () => {
    const { container } = render(<BrandSpecimenPage />);

    const heading = screen.getByRole("heading", {
      level: 1,
      name: /Darío Martínez Kostyuk/i,
    });
    expect(heading).toBeDefined();

    const heroHeader = heading.closest("header");
    expect(heroHeader).not.toBeNull();
    const portrait = within(heroHeader!).getByRole("img", {
      name: /Retrato de Darío Martínez Kostyuk/i,
    });
    expect(portrait.getAttribute("src")).toContain("dario-asl.jpg");

    const main = screen.getByRole("main");
    expect(main.textContent).toContain("vukio.dev");
    expect(main.textContent).toContain("v_");
    expect(main.textContent?.toLowerCase()).not.toContain("v-tree");

    const links = Array.from(container.querySelectorAll("a"));
    const forbiddenSocialHosts = [
      "linkedin.com",
      "x.com",
      "twitter.com",
      "bsky.app",
      "mailto:",
    ];
    for (const link of links) {
      const href = link.getAttribute("href") ?? "";
      for (const host of forbiddenSocialHosts) {
        expect(href).not.toContain(host);
      }
    }
  });

  test("renders dual-mode botanical oklch color ramp, semantic statuses, and progressive surface elevations", () => {
    render(<BrandSpecimenPage />);

    const paletteSection = screen.getByRole("region", {
      name: /Paleta botánica y superficies/i,
    });
    const scoped = within(paletteSection);

    expect(scoped.getByText(/oklch\(0\.344 0\.066 157\.2\)/i)).toBeDefined();
    expect(scoped.getByText(/oklch\(0\.556 0\.109 157\.1\)/i)).toBeDefined();
    expect(scoped.getByText(/oklch\(0\.145 0\.016 157\)/i)).toBeDefined();

    expect(scoped.getByText("Superficie 1")).toBeDefined();
    expect(scoped.getByText("Superficie 2")).toBeDefined();
    expect(scoped.getByText("Superficie 3")).toBeDefined();

    expect(scoped.getByText("Activo")).toBeDefined();
    expect(scoped.getByText("En progreso")).toBeDefined();
    expect(scoped.getByText("Archivado")).toBeDefined();
    expect(scoped.getByText(/in oklch/i)).toBeDefined();
  });

  test("showcases concentric nested-radius surface geometry, horizontal edge-fade strip, and all 7 fluid typography scale tokens", () => {
    render(<BrandSpecimenPage />);

    const geometrySection = screen.getByRole("region", {
      name: /Geometría concéntrica de superficies/i,
    });
    const geometryScoped = within(geometrySection);
    expect(geometryScoped.getByText(/r_inner = r_outer - padding/i)).toBeDefined();
    expect(geometryScoped.getByText(/28px − 20px = 8px/i)).toBeDefined();
    expect(geometryScoped.getByText(/32px − 16px = 16px/i)).toBeDefined();
    expect(
      geometryScoped.getByText(/Tira horizontal con desvanecimiento lateral/i),
    ).toBeDefined();
    const marqueeTrack = geometrySection.querySelector(".carousel-track");
    expect(marqueeTrack).not.toBeNull();
    expect(
      marqueeTrack!.querySelectorAll("[aria-hidden='true']").length,
    ).toBeGreaterThan(0);
    const marqueeItems = within(
      geometryScoped.getByRole("list", { name: "Tecnologías" }),
    ).getAllByRole("listitem");
    expect(marqueeItems.length).toBeGreaterThan(0);

    const typographySection = screen.getByRole("region", {
      name: /Escala tipográfica fluida/i,
    });
    const typeScoped = within(typographySection);
    expect(typeScoped.getAllByText(/Red Hat Display/i).length).toBeGreaterThan(
      0,
    );
    expect(typeScoped.getAllByText(/Red Hat Mono/i).length).toBeGreaterThan(0);

    for (const token of [
      "--text-display",
      "--text-h1",
      "--text-h2",
      "--text-h3",
      "--text-body-lg",
      "--text-body",
      "--text-meta",
    ]) {
      expect(typeScoped.getByText(new RegExp(`${token}(?![-a-z])`))).toBeDefined();
    }
  });

  test("showcases interactive primary-radial, secondary, and ghost buttons with calibrated icon stroke weights", () => {
    render(<BrandSpecimenPage />);

    const controlsSection = screen.getByRole("region", {
      name: /Botones y movimiento táctil/i,
    });
    const scoped = within(controlsSection);

    const primaryBtn = scoped.getByRole("button", { name: /Primario radial/i });
    const secondaryBtn = scoped.getByRole("button", {
      name: /Acción secundaria/i,
    });
    const ghostBtn = scoped.getByRole("button", { name: /Acción fantasma/i });

    expect(primaryBtn.getAttribute("type")).toBe("button");
    expect(secondaryBtn.getAttribute("type")).toBe("button");
    expect(ghostBtn.getAttribute("type")).toBe("button");

    const strokeWidths = Array.from(controlsSection.querySelectorAll("svg"))
      .map((svg) => Number(svg.getAttribute("stroke-width")))
      .filter((n) => !Number.isNaN(n) && n > 0);

    expect(strokeWidths).toContain(1.5);
    expect(strokeWidths).toContain(1.85);
    expect(strokeWidths).toContain(2.25);
  });

  test("defaults theme toggle to system prefers-color-scheme without SSR inline light-icon flash and persists across reloads", () => {
    const originalMatchMedia = window.matchMedia;
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;

    const ssrHtml = renderToStaticMarkup(<BrandSpecimenPage />);
    const ssrDoc = new DOMParser().parseFromString(ssrHtml, "text/html");
    const ssrToggle = ssrDoc.querySelector(
      "button[aria-label='Alternar modo oscuro']",
    );
    expect(ssrToggle).not.toBeNull();
    for (const icon of Array.from(ssrToggle!.querySelectorAll("svg"))) {
      expect(icon.getAttribute("style")).toBeNull();
    }

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-color-scheme: dark)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      const firstMount = render(<BrandSpecimenPage />);
      const toggle = screen.getAllByRole("button", {
        name: /Alternar modo oscuro/i,
      })[0];

      expect(toggle.getAttribute("aria-pressed")).toBe("true");

      fireEvent.click(toggle);

      expect(toggle.getAttribute("aria-pressed")).toBe("false");
      expect(document.documentElement.dataset.theme).toBe("light");
      expect(window.localStorage.getItem("theme")).toBe("light");

      fireEvent.click(toggle);

      expect(toggle.getAttribute("aria-pressed")).toBe("true");
      expect(document.documentElement.dataset.theme).toBe("dark");
      expect(window.localStorage.getItem("theme")).toBe("dark");

      fireEvent.click(toggle);
      expect(window.localStorage.getItem("theme")).toBe("light");

      firstMount.unmount();
      delete document.documentElement.dataset.theme;

      render(<BrandSpecimenPage />);
      const reloadedToggle = screen.getAllByRole("button", {
        name: /Alternar modo oscuro/i,
      })[0];

      expect(reloadedToggle.getAttribute("aria-pressed")).toBe("false");
      expect(document.documentElement.dataset.theme).toBe("light");
    } finally {
      window.matchMedia = originalMatchMedia;
      window.localStorage.clear();
      delete document.documentElement.dataset.theme;
    }
  });

  test("renders frosted navigation bar with brand mark, section anchors, theme toggle, and exclusive Linktree radial CTA", () => {
    const { container } = render(<BrandSpecimenPage />);

    const nav = screen.getByRole("navigation", {
      name: /Navegación principal/i,
    });
    const scoped = within(nav);

    const brandLink = scoped.getByRole("link", { name: /vukio\.dev/i });
    expect(brandLink.getAttribute("href")).toBe("/");

    expect(
      scoped.getByRole("button", { name: "Abrir menú" }),
    ).toBeDefined();
    expect(scoped.queryByRole("link", { name: /^(ES|EN)$/ })).toBeNull();
    expect(
      scoped.queryByRole("group", { name: /idioma|language/i }),
    ).toBeNull();

    expect(
      scoped.getByRole("link", { name: "Proyectos" }).getAttribute("href"),
    ).toBe("#proyectos");
    expect(
      scoped.getByRole("link", { name: "Trayectoria" }).getAttribute("href"),
    ).toBe("#trayectoria");
    expect(
      scoped.getByRole("link", { name: "Actividades" }).getAttribute("href"),
    ).toBe("#actividades");
    expect(
      scoped
        .getByRole("link", { name: "Certificaciones" })
        .getAttribute("href"),
    ).toBe("#certificaciones");
    expect(
      scoped.queryByRole("link", { name: /Especialidades/i }),
    ).toBeNull();
    expect(container.querySelector("#especialidades")).toBeNull();

    expect(
      scoped.getByRole("button", { name: /Alternar modo oscuro/i }),
    ).toBeDefined();

    const cta = scoped.getByRole("link", { name: /^Redes y contacto$/i });
    expect(cta.getAttribute("href")).toBe("https://linktree.vukio.dev");

    const allLinks = Array.from(container.querySelectorAll("a"));
    const linktreeLinks = allLinks.filter(
      (link) => link.getAttribute("href") === "https://linktree.vukio.dev",
    );
    expect(linktreeLinks).toHaveLength(1);

    for (const link of allLinks) {
      const href = link.getAttribute("href") ?? "";
      expect(href).not.toMatch(
        /linkedin\.com|x\.com|twitter\.com|bsky\.app|^mailto:/i,
      );
      expect(href).not.toMatch(/^https?:\/\/(www\.)?github\.com\/[^/]+\/?$/i);
    }
  });

  test("renders Linktree-derived falling botanical cubes inside the hero card and disables them under prefers-reduced-motion", () => {
    const originalMatchMedia = window.matchMedia;

    const getFallingCubes = (root: Element) =>
      Array.from(root.querySelectorAll<HTMLElement>(".hero-cube"));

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

      const normalMount = render(<BrandSpecimenPage />);
      const heroHeader = screen
        .getByRole("heading", { level: 1, name: /Darío Martínez Kostyuk/i })
        .closest("header");
      expect(heroHeader).not.toBeNull();

      const heroCubes = getFallingCubes(heroHeader!);
      expect(heroCubes.length).toBeGreaterThanOrEqual(10);

      for (const section of screen.getAllByRole("region")) {
        expect(getFallingCubes(section)).toHaveLength(0);
      }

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

      render(<BrandSpecimenPage />);
      const reducedHeroHeader = screen
        .getByRole("heading", { level: 1, name: /Darío Martínez Kostyuk/i })
        .closest("header");
      expect(reducedHeroHeader).not.toBeNull();
      expect(getFallingCubes(reducedHeroHeader!)).toHaveLength(0);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  test("renders the Spanish #proyectos specimen section with screenshot-free Project cards across all 5 operational statuses, Technologies, and optional Milestone context", () => {
    render(<BrandSpecimenPage />);

    const projectsSection = screen.getByRole("region", {
      name: /Proyectos/i,
    });
    expect(projectsSection.getAttribute("id")).toBe("proyectos");
    expect(projectsSection.textContent).toContain("Tecnologías");
    expect(projectsSection.textContent).not.toMatch(/etiquetas|\bTechnology\b/);

    const scoped = within(projectsSection);
    const projectCards = scoped.getAllByRole("article");

    for (const statusSlug of [
      "self-hosted",
      "open-source",
      "production",
      "wip",
      "archived",
    ]) {
      expect(
        projectCards.some((card) =>
          new RegExp(statusSlug, "i").test(card.textContent ?? ""),
        ),
      ).toBe(true);
    }

    const homelabCard = scoped
      .getByRole("heading", { name: /Clúster Kubernetes bare-metal/i })
      .closest("article");
    expect(homelabCard).not.toBeNull();
    const homelabScoped = within(homelabCard!);
    expect(homelabScoped.getByText("Kubernetes")).toBeDefined();
    expect(homelabScoped.getByText("Talos Linux")).toBeDefined();
    expect(homelabScoped.getByText(/Aula de Software Libre/i)).toBeDefined();

    const cliCard = scoped
      .getByRole("heading", { name: /ferrum-ctl/i })
      .closest("article");
    expect(cliCard).not.toBeNull();
    const cliScoped = within(cliCard!);
    expect(cliScoped.getByText("Rust")).toBeDefined();
    expect(cliScoped.queryByText(/Origen:/i)).toBeNull();
    expect(cliCard!.querySelectorAll("img")).toHaveLength(0);
  });

  test("links Project repositories, documentation, and live deployments directly without Linktree and renders the optional diagram figure", () => {
    render(<BrandSpecimenPage />);

    const projectsSection = screen.getByRole("region", {
      name: /Proyectos/i,
    });
    const scoped = within(projectsSection);

    const homelabCard = scoped
      .getByRole("heading", { name: /Clúster Kubernetes bare-metal/i })
      .closest("article")!;
    const homelabScoped = within(homelabCard);

    const repoLink = homelabScoped.getByRole("link", { name: /Repositorio/i });
    const docsLink = homelabScoped.getByRole("link", { name: /Documentación/i });
    const deployLink = homelabScoped.getByRole("link", { name: /Despliegue/i });

    expect(repoLink.getAttribute("href")).toBe(
      "https://github.com/Vukio-dev/vukio-homelab",
    );
    expect(docsLink.getAttribute("href")).toBe(
      "https://docs.vukio.dev/homelab",
    );
    expect(deployLink.getAttribute("href")).toBe("https://status.vukio.dev");

    for (const projectLink of scoped.getAllByRole("link")) {
      expect(projectLink.getAttribute("href") ?? "").not.toContain(
        "linktree.vukio.dev",
      );
    }

    const cliCard = scoped
      .getByRole("heading", { name: /ferrum-ctl/i })
      .closest("article")!;
    const cliScoped = within(cliCard);
    expect(
      cliScoped.getByRole("link", { name: /Documentación/i }).getAttribute("href"),
    ).toBe("https://docs.rs/ferrum-ctl");
    expect(cliScoped.queryByRole("link", { name: /Despliegue/i })).toBeNull();

    const diagramVisual = homelabScoped.getByRole("img", {
      name: /Topología de red del clúster bare-metal/i,
    });
    expect(diagramVisual.closest("figure")).not.toBeNull();
    expect(homelabScoped.getByText(/Diagrama opcional/i)).toBeDefined();
    expect(cliScoped.queryByRole("img")).toBeNull();
  });

  test("renders the Spanish #trayectoria specimen section in reverse-chronological order with academic, community, and experience Milestones, date ranges, and organization attribution", () => {
    render(<BrandSpecimenPage />);

    const trajectorySection = screen.getByRole("region", {
      name: /Trayectoria/i,
    });
    expect(trajectorySection.getAttribute("id")).toBe("trayectoria");
    expect(trajectorySection.textContent).toContain("Hitos");
    expect(trajectorySection.textContent).not.toMatch(
      /\bMilestones\b|\bacademic\b|\bcommunity\b|\bexperience\b/,
    );

    const scoped = within(trajectorySection);

    expect(scoped.getAllByText(/Formación académica/i).length).toBeGreaterThan(0);
    expect(scoped.getAllByText(/Comunidad/i).length).toBeGreaterThan(0);
    expect(scoped.getAllByText(/Experiencia profesional/i).length).toBeGreaterThan(
      0,
    );

    const milestoneArticles = scoped.getAllByRole("article");
    expect(milestoneArticles.length).toBeGreaterThanOrEqual(4);
    expect(milestoneArticles[0]?.textContent).toMatch(/oct 2022\s*—\s*presente/);
    expect(milestoneArticles[1]?.textContent).toMatch(/feb 2023\s*—\s*presente/);
    expect(milestoneArticles[2]?.textContent).toMatch(/sep 2021\s*—\s*jun 2025/);
    expect(milestoneArticles[3]?.textContent).toMatch(/jun 2024\s*—\s*may 2025/);

    const ucoMilestone = scoped
      .getByRole("heading", { name: /Grado en Ingeniería Informática/i })
      .closest("article");
    expect(ucoMilestone).not.toBeNull();
    expect(
      within(ucoMilestone!).getByText(/Universidad de Córdoba \(UCO\)/i),
    ).toBeDefined();
    expect(
      within(ucoMilestone!).getByText(/sep 2021\s*—\s*jun 2025/),
    ).toBeDefined();

    expect(scoped.getByText(/Aula de Software Libre · UCO/i)).toBeDefined();
    expect(scoped.getByText(/SalmorejoTech/i)).toBeDefined();
  });

  test("renders the Spanish #actividades specimen section with concentric 28px - 16px = 12px alternating Activity cards, photographed and botanical v_ reserve frames, and zero numeric ratings, stars, or skill percentage bars across /brand", () => {
    const { container } = render(<BrandSpecimenPage />);

    expect(screen.queryByRole("region", { name: /Especialidades/i })).toBeNull();

    const activitiesSection = screen.getByRole("region", {
      name: /Actividades/i,
    });
    expect(activitiesSection.getAttribute("id")).toBe("actividades");
    expect(activitiesSection.textContent).toContain("Tecnologías");
    expect(activitiesSection.textContent).toContain("28px − 16px = 12px");
    expect(activitiesSection.textContent).not.toMatch(
      /\bTechnologies\b|\bSpecialty\b|\bSpecialties\b|\bEspecialidades\b/,
    );

    const scoped = within(activitiesSection);
    const cards = scoped.getAllByRole("article");
    expect(cards.length).toBeGreaterThanOrEqual(2);

    for (const [index, card] of cards.entries()) {
      expect(card.style.getPropertyValue("--surface-radius")).toBe("28px");
      expect(card.style.getPropertyValue("--surface-padding")).toBe("16px");
      expect(card.style.getPropertyValue("--surface-inner-radius")).toBe("12px");

      const expectedSide = index % 2 === 0 ? "left" : "right";
      expect(card.getAttribute("data-media-side")).toBe(expectedSide);

      const mediaFrame = card.querySelector(".surface-inner");
      const heading = within(card).getByRole("heading", { level: 3 });
      expect(mediaFrame).not.toBeNull();
      expect(
        Boolean(
          mediaFrame!.compareDocumentPosition(heading) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ).toBe(true);
    }

    const photographedCard = scoped
      .getByRole("heading", {
        name: /Talleres prácticos de Linux y autoalojamiento/i,
      })
      .closest("article");
    expect(photographedCard).not.toBeNull();
    expect(photographedCard!.getAttribute("data-media-side")).toBe("left");
    const activityPhoto = within(photographedCard!).getByRole("img", {
      name: /Aula de Software Libre/i,
    });
    expect(activityPhoto.getAttribute("src")).toContain("dario-asl.jpg");
    expect(
      within(photographedCard!).getByText(/sep 2023\s*—\s*presente/),
    ).toBeDefined();
    expect(within(photographedCard!).getByText("Kubernetes")).toBeDefined();
    expect(
      within(photographedCard!)
        .getByRole("link", { name: /Ver actividad/i })
        .getAttribute("href"),
    ).toBe("https://www.uco.es/aulasoftwarelibre");

    const reserveCard = scoped
      .getByRole("heading", { name: /SalmorejoTech 2026/i })
      .closest("article");
    expect(reserveCard).not.toBeNull();
    expect(reserveCard!.getAttribute("data-media-side")).toBe("right");
    expect(reserveCard!.querySelectorAll("img")).toHaveLength(0);
    const reserveInset = reserveCard!.querySelector(".surface-inner");
    expect(reserveInset).not.toBeNull();
    expect(reserveInset!.querySelector("svg")).not.toBeNull();
    expect(reserveInset!.textContent).toContain("v_");
    expect(reserveInset!.textContent).toContain("2026");
    expect(reserveInset!.textContent).not.toContain("presente");
    expect(reserveInset!.textContent).toContain("Coordinador general");
    expect(reserveInset!.textContent).toContain("SalmorejoTech");
    expect(
      within(reserveCard!)
        .getByRole("link", { name: /Ver actividad/i })
        .getAttribute("href"),
    ).toBe("https://salmorejo.tech/2026");

    for (const activityLink of scoped.getAllByRole("link")) {
      expect(activityLink.getAttribute("href") ?? "").not.toContain(
        "linktree.vukio.dev",
      );
    }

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

  test("renders the Spanish #certificaciones specimen section across language, technical, and course categories with optional Milestone, Technologies, and direct PDF/verification links", () => {
    render(<BrandSpecimenPage />);

    const certificationsSection = screen.getByRole("region", {
      name: /Certificaciones/i,
    });
    expect(certificationsSection.getAttribute("id")).toBe("certificaciones");
    expect(certificationsSection.textContent).not.toMatch(
      /\blanguage\b|\bcourse\b|\btechnical\b/,
    );
    const scoped = within(certificationsSection);
    const cards = scoped.getAllByRole("article");
    expect(cards).toHaveLength(3);
    expect(scoped.getByText("Idioma")).toBeDefined();
    expect(scoped.getByText("Certificación técnica")).toBeDefined();
    expect(scoped.getByText("Curso")).toBeDefined();
    expect(scoped.getByText("British Council")).toBeDefined();
    expect(scoped.getByText("11 dic 2026")).toBeDefined();
    expect(scoped.getByText("jun 2025")).toBeDefined();
    expect(scoped.getByText("feb 2025")).toBeDefined();

    // Language card omits footer and proof links
    const aptisCard = scoped
      .getByRole("heading", { name: /Aptis ESOL International — Nivel C1/i })
      .closest("article")!;
    expect(aptisCard.querySelector(".border-t")).toBeNull();
    expect(within(aptisCard).queryAllByRole("link")).toHaveLength(0);

    // Technical card renders Milestone attribution, Technology badges, and direct verification + PDF links
    const k8sCard = scoped
      .getByRole("heading", {
        name: /Administración declarativa de clústeres Kubernetes/i,
      })
      .closest("article")!;
    const k8sScoped = within(k8sCard);
    expect(
      k8sScoped.getByText(
        "Hito: Coordinación de infraestructura y talleres",
      ),
    ).toBeDefined();
    expect(k8sScoped.getByText("Kubernetes")).toBeDefined();
    expect(k8sScoped.getByText("Linux")).toBeDefined();

    const k8sVerifyLink = k8sScoped.getByRole("link", {
      name: "Verificar credencial de Administración declarativa de clústeres Kubernetes",
    });
    expect(k8sVerifyLink.getAttribute("href")).toBe(
      "https://trainingportal.linuxfoundation.org/verify/specimen-cka",
    );
    expect(k8sVerifyLink.getAttribute("target")).toBe("_blank");
    expect(k8sVerifyLink.getAttribute("rel")).toBe("noopener noreferrer");

    const k8sPdfLink = k8sScoped.getByRole("link", {
      name: "Ver certificado (PDF) de Administración declarativa de clústeres Kubernetes",
    });
    expect(k8sPdfLink.getAttribute("href")).toBe(
      "/certifications/specimen-k8s-admin.pdf",
    );
    expect(k8sPdfLink.getAttribute("target")).toBe("_blank");
    expect(k8sPdfLink.getAttribute("rel")).toBe("noopener noreferrer");

    // Course card renders Technology badge and Milestone attribution without external Linktree links
    const courseCard = scoped
      .getByRole("heading", {
        name: /Sistemas concurrentes y seguridad de memoria en Rust/i,
      })
      .closest("article")!;
    expect(within(courseCard).getByText("Rust")).toBeDefined();
    expect(
      within(courseCard).getByText("Hito: Grado en Ingeniería Informática"),
    ).toBeDefined();

    for (const certLink of scoped.getAllByRole("link")) {
      expect(certLink.getAttribute("href") ?? "").not.toContain(
        "linktree.vukio.dev",
      );
    }
  });

  test("compiles app/globals.css through @tailwindcss/turbopack with dual-mode theme rules, borders, and dev cache poison guard", async () => {
    expect(nextConfig.experimental?.turbopackFileSystemCacheForDev).toBe(false);

    const requireCjs = createRequire(import.meta.url);
    const tailwindTurbopackLoader = requireCjs("@tailwindcss/turbopack") as (
      this: unknown,
      source: string,
    ) => void;

    const globalsPath = path.resolve(process.cwd(), "app/globals.css");
    const source = fs.readFileSync(globalsPath, "utf8");

    const compiledCss = await new Promise<string>((resolve, reject) => {
      const loaderContext = {
        getOptions: () => ({}),
        resource: globalsPath,
        resourcePath: globalsPath,
        rootContext: process.cwd(),
        addDependency: () => {},
        addContextDependency: () => {},
        async: () => (err: Error | null, result?: string) => {
          if (err) reject(err);
          else resolve(result ?? "");
        },
      };
      tailwindTurbopackLoader.call(loaderContext, source);
    });

    expect(compiledCss).toContain("--border-strong:");
    expect(compiledCss).toContain("data-theme");
    expect(compiledCss).toContain(".surface-inner");
    expect(compiledCss).toContain(".hero-cube");
    expect(compiledCss).toContain(".ambient-backdrop");
    expect(compiledCss).not.toContain("font-family: Arial");
  });

  test("renders an isolated static Spanish <html lang=\"es\"> root layout sharing fonts, theme initialization, and ambient backdrop", () => {
    expect(ensureStatic).toBe("navigation");
    expect(brandLayoutMetadata.metadataBase?.toString()).toBe(
      "https://vukio.dev/",
    );
    expect(brandPageMetadata.title).toBe(
      "Espécimen de Marca | Darío Martínez Kostyuk (Vukio)",
    );
    expect(brandPageMetadata.alternates?.canonical).toBe("/brand");

    const html = renderToStaticMarkup(
      <BrandLayout params={Promise.resolve({})}>
        <main>Brand</main>
      </BrandLayout>,
    );
    const doc = new DOMParser().parseFromString(html, "text/html");

    expect(doc.documentElement.getAttribute("lang")).toBe("es");
    expect(doc.documentElement.className).toContain("--font-red-hat-display");
    expect(doc.documentElement.className).toContain("--font-red-hat-mono");

    const themeScript = doc.head.querySelector("script");
    expect(themeScript).not.toBeNull();
    expect(themeScript!.innerHTML).toContain('localStorage.getItem("theme")');
    expect(themeScript!.innerHTML).toContain(
      "document.documentElement.dataset.theme",
    );
    expect(doc.body.querySelector(".ambient-backdrop")).not.toBeNull();
  });
});
