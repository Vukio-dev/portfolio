import { notFound } from "next/navigation";
import { DocumentShell } from "@/app/_components/document-shell";
import { isLocale, SUPPORTED_LOCALES } from "@/domain/locale";

export const ensureStatic = "navigation";

// Under Next.js 16 `cacheComponents`, `dynamicParams` is disallowed; param matching closes `[locale]`.
export const unstable_paramMatching = {
  locale: "not-found",
} as const;

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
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
