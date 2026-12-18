import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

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
