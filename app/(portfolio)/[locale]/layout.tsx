import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentShell } from "@/app/_components/document-shell";
import {
  DEFAULT_LOCALE,
  isLocale,
  SUPPORTED_LOCALES,
  type Locale,
} from "@/domain/locale";

export const ensureStatic = "navigation";

// Under Next.js 16 `cacheComponents`, `dynamicParams` is disallowed; param matching closes `[locale]`.
export const unstable_paramMatching = {
  locale: "not-found",
} as const;

const SITE_URL = "https://vukio.dev";
const SITE_NAME = "Darío Martínez Kostyuk · vukio.dev";
const TITLE_TEMPLATE = "%s | Darío Martínez Kostyuk (Vukio)";

const PORTFOLIO_LOCALE_METADATA: Record<
  Locale,
  {
    title: string;
    description: string;
    openGraphLocale: string;
  }
> = {
  es: {
    title:
      "Darío Martínez Kostyuk (Vukio) — Ingeniería Informática, Rust, Kubernetes y Linux",
    description:
      "Portfolio de Darío Martínez Kostyuk (Vukio): Rust, Kubernetes, Linux e infraestructura.",
    openGraphLocale: "es_ES",
  },
  en: {
    title:
      "Darío Martínez Kostyuk (Vukio) — Computer Engineering, Rust, Kubernetes & Linux",
    description:
      "Darío Martínez Kostyuk (Vukio)'s Portfolio: Rust, Kubernetes, Linux, and infrastructure.",
    openGraphLocale: "en_US",
  },
};

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Pick<LayoutProps<"/[locale]">, "params">): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const copy = PORTFOLIO_LOCALE_METADATA[locale];
  const languages = Object.fromEntries([
    ...SUPPORTED_LOCALES.map((supportedLocale) => [
      supportedLocale,
      `/${supportedLocale}`,
    ]),
    ["x-default", `/${DEFAULT_LOCALE}`],
  ]);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: copy.title,
      template: TITLE_TEMPLATE,
    },
    description: copy.description,
    alternates: {
      canonical: `/${locale}`,
      languages,
    },
    authors: [{ name: "Darío Martínez Kostyuk", url: SITE_URL }],
    creator: "Darío Martínez Kostyuk (Vukio)",
    openGraph: {
      type: "website",
      locale: copy.openGraphLocale,
      url: `${SITE_URL}/${locale}`,
      siteName: SITE_NAME,
      title: copy.title,
      description: copy.description,
    },
  };
}

export default async function PortfolioLocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return <DocumentShell lang={locale}>{children}</DocumentShell>;
}
