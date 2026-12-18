import { AsyncLocalStorage } from "node:async_hooks";
// Pull in Next.js's ambient globalThis.AsyncLocalStorage declaration for standalone typechecking.
import type {} from "next/server";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

globalThis.AsyncLocalStorage ??= AsyncLocalStorage;

vi.mock("next/font/google", () => ({
  Red_Hat_Display: ({ variable }: { variable: string }) => ({
    className: "font-red-hat-display",
    variable,
    style: { fontFamily: "Red Hat Display" },
  }),
  Red_Hat_Mono: ({ variable }: { variable: string }) => ({
    className: "font-red-hat-mono",
    variable,
    style: { fontFamily: "Red Hat Mono" },
  }),
}));

afterEach(() => {
  cleanup();
});
