import Image from "next/image";
import { notFound } from "next/navigation";
import { LocaleSwitcher } from "@/app/_components/locale-switcher";
import { PortfolioSections } from "@/app/_components/portfolio-sections";
import {
  PORTFOLIO_SECTION_KEYS,
  PORTFOLIO_UI_COPY,
} from "@/app/_components/portfolio-ui-copy";
import { TechnologyMarquee } from "@/app/_components/technology-marquee";
import { loadPortfolio } from "@/app/portfolio-data";
import { Button } from "@/components/ui/button";
import { HeroAtmosphere } from "@/components/ui/hero-atmosphere";
import { Navbar } from "@/components/ui/navbar";
import { Surface, SurfaceInset } from "@/components/ui/surface";
import { isLocale } from "@/domain/locale";

export default async function PortfolioPage({
  params,
}: PageProps<"/[locale]">) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const portfolio = loadPortfolio(locale);
  const { vukio, technologies } = portfolio;
  const copy = PORTFOLIO_UI_COPY[locale];
  const navItems = PORTFOLIO_SECTION_KEYS.map((key) => ({
    label: copy.sections[key].navLabel,
    href: `#${copy.sections[key].id}`,
  }));

  return (
    <div className="min-h-dvh text-foreground">
      <div className="sticky top-0 z-40 mx-auto w-full max-w-5xl px-6 pt-4 sm:px-8 sm:pt-6">
        <Navbar
          brandHref={`/${locale}`}
          navAriaLabel={copy.nav.ariaLabel}
          openMenuLabel={copy.nav.openMenuLabel}
          closeMenuLabel={copy.nav.closeMenuLabel}
          themeToggleLabel={copy.nav.themeToggleLabel}
          controls={
            <LocaleSwitcher
              locale={locale}
              ariaLabel={copy.nav.localeSwitcherLabel}
            />
          }
          items={navItems}
          cta={{
            label: copy.nav.ctaLabel,
            href: "https://linktree.vukio.dev",
            external: true,
          }}
        />
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-6 py-10 sm:gap-20 sm:px-8 sm:py-12">
        <header
          aria-labelledby="vukio-hero-heading"
          className="relative isolate flex flex-col gap-8 overflow-hidden rounded-[28px] border border-border-subtle bg-surface-1 p-6 sm:p-8"
        >
          <HeroAtmosphere />

          <div className="relative z-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
            <Surface
              elevation={2}
              radius={24}
              padding={4}
              className="shrink-0"
            >
              <SurfaceInset className="overflow-hidden border border-border-subtle">
                <Image
                  src={vukio.portraitSrc}
                  alt={vukio.portraitAlt}
                  width={192}
                  height={192}
                  preload
                  unoptimized={!vukio.portraitSrc.startsWith("/")}
                  sizes="(max-width: 640px) 144px, 160px"
                  className="block size-36 object-cover sm:size-40"
                />
              </SurfaceInset>
            </Surface>

            <div className="flex flex-1 flex-col gap-4">
              <div className="flex flex-col gap-2">
                <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
                  <span>
                    {vukio.alias} · {vukio.domain}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{vukio.location}</span>
                </p>

                <div className="flex flex-col gap-1">
                  <h1
                    id="vukio-hero-heading"
                    className="font-sans font-medium tracking-[-0.025em] text-foreground"
                    style={{ fontSize: "var(--text-display)", lineHeight: 1.06 }}
                  >
                    {vukio.fullName}
                  </h1>
                  <p className="font-mono text-sm text-foreground-secondary">
                    {vukio.headline}
                  </p>
                </div>
              </div>

              <p
                className="max-w-2xl text-foreground-secondary"
                style={{ fontSize: "var(--text-body)", lineHeight: 1.6 }}
              >
                {vukio.bio}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  variant="secondary"
                  href={vukio.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.hero.cvLabel}
                </Button>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex flex-col gap-3 border-t border-border-subtle pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted">
                {copy.hero.technologiesLabel}
              </span>
              <span className="font-mono text-xs text-muted">
                {copy.hero.domainFocusTagline}
              </span>
            </div>

            <TechnologyMarquee
              technologies={technologies}
              ariaLabel={copy.hero.technologiesLabel}
            />
          </div>
        </header>

        <PortfolioSections portfolio={portfolio} locale={locale} />
      </main>
    </div>
  );
}
