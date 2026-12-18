import type { Metadata } from "next";
import { DocumentShell } from "@/app/_components/document-shell";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  metadataBase: new URL("https://vukio.dev"),
  title: {
    default:
      "Darío Martínez Kostyuk (Vukio) — Ingeniería Informática, Rust, Kubernetes y Linux",
    template: "%s | Darío Martínez Kostyuk (Vukio)",
  },
  authors: [{ name: "Darío Martínez Kostyuk", url: "https://vukio.dev" }],
  creator: "Darío Martínez Kostyuk (Vukio)",
};

export default function BrandLayout({ children }: LayoutProps<"/brand">) {
  return <DocumentShell lang="es">{children}</DocumentShell>;
}
