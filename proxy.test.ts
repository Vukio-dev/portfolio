import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, test } from "vitest";
import nextConfig from "@/next.config";
import { config, proxy } from "./proxy";

function expectLocaleRedirect(
  response: Response,
  expectedLocation: string,
  label?: string,
) {
  expect(response.status, label).toBe(307);
  expect(response.headers.get("location"), label).toBe(expectedLocation);
  expect(response.headers.get("vary"), label).toBe("Accept-Language, Cookie");
}

describe("Root / locale negotiation proxy (HTTP Seam)", () => {
  test("redirects headerless root requests to /en with 307, Vary header, and preserves URL fragments and query params", () => {
    expectLocaleRedirect(
      proxy(new NextRequest("https://vukio.dev/")),
      "https://vukio.dev/en",
    );
    expectLocaleRedirect(
      proxy(new NextRequest("https://vukio.dev/#projects")),
      "https://vukio.dev/en#projects",
    );
    expectLocaleRedirect(
      proxy(new NextRequest("https://vukio.dev/?ref=cv#proyectos")),
      "https://vukio.dev/en?ref=cv#proyectos",
    );
  });

  test("negotiates weighted Accept-Language headers in descending q order and falls back to /en for unsupported or malformed headers", () => {
    const spanishHeaders = [
      "es",
      "es-ES,es;q=0.9,en;q=0.8",
      "es-419,en;q=0.7",
      "ES-MX;Q=0.9, EN-US;Q=0.8",
      "en;q=0.4, es;q=0.8",
      "fr-FR, de;q=0.9, es-AR;q=0.7, en;q=0.6",
      "es;q=0.8, en;q=0.8",
      "bad_tag;q=oops, es-ES;q=0.9",
    ];

    for (const acceptLanguage of spanishHeaders) {
      expectLocaleRedirect(
        proxy(
          new NextRequest("https://vukio.dev/", {
            headers: { "accept-language": acceptLanguage },
          }),
        ),
        "https://vukio.dev/es",
        acceptLanguage,
      );
    }

    const englishFallbackHeaders = [
      "en-GB",
      "en-US,en;q=0.9,es;q=0.5",
      "es;q=0.4, en;q=0.8",
      "en;q=0.8, es;q=0.8",
      "fr-FR",
      "de-DE",
      "*",
      "fr-CH, fr;q=0.9, de;q=0.7, *;q=0.5",
      "es;q=0",
      "",
      "   ",
      ";;;",
      "es;q=invalid",
      "es;q=1.5",
      "es;q=-0.2",
      "es;q=0.9;q=0.4",
      "es_ES",
    ];

    for (const acceptLanguage of englishFallbackHeaders) {
      expectLocaleRedirect(
        proxy(
          new NextRequest("https://vukio.dev/", {
            headers: { "accept-language": acceptLanguage },
          }),
        ),
        "https://vukio.dev/en",
        acceptLanguage,
      );
    }
  });

  test("honors valid NEXT_LOCALE cookie over Accept-Language and ignores invalid or malformed cookie values", () => {
    expectLocaleRedirect(
      proxy(
        new NextRequest("https://vukio.dev/", {
          headers: {
            cookie: "theme=dark; NEXT_LOCALE=es; foo=bar",
            "accept-language": "en-US,en;q=0.9",
          },
        }),
      ),
      "https://vukio.dev/es",
    );

    const mutatedCookieRequest = new NextRequest("https://vukio.dev/", {
      headers: { "accept-language": "en-US,en;q=0.9" },
    });
    mutatedCookieRequest.cookies.set("NEXT_LOCALE", "es");
    expectLocaleRedirect(proxy(mutatedCookieRequest), "https://vukio.dev/es");

    expectLocaleRedirect(
      proxy(
        new NextRequest("https://vukio.dev/", {
          headers: {
            cookie: "NEXT_LOCALE=en",
            "accept-language": "es-ES,es;q=0.9",
          },
        }),
      ),
      "https://vukio.dev/en",
    );

    const invalidCookies = [
      "NEXT_LOCALE=fr",
      "NEXT_LOCALE=ES",
      "NEXT_LOCALE=es-ES",
      "NEXT_LOCALE=",
      "NEXT_LOCALE=%E0%A4%A",
      "bad=%E0%A4%A; NEXT_LOCALE=invalid",
    ];

    for (const cookie of invalidCookies) {
      expectLocaleRedirect(
        proxy(
          new NextRequest("https://vukio.dev/", {
            headers: { cookie, "accept-language": "es-ES" },
          }),
        ),
        "https://vukio.dev/es",
        cookie,
      );

      expectLocaleRedirect(
        proxy(
          new NextRequest("https://vukio.dev/", {
            headers: { cookie, "accept-language": "fr-FR" },
          }),
        ),
        "https://vukio.dev/en",
        cookie,
      );
    }
  });

  test("matches / exclusively and never intercepts or redirects localized routes, /brand, framework internals, or static assets", () => {
    for (const rootUrl of ["/", "/#proyectos", "/?ref=cv"]) {
      expect(
        unstable_doesMiddlewareMatch({
          config,
          nextConfig,
          url: rootUrl,
        }),
        rootUrl,
      ).toBe(true);
    }

    const excludedPaths = [
      "/es",
      "/en",
      "/brand",
      "/icon",
      "/_next/static/chunks/main.js",
      "/_next/image?url=%2Fdario-asl.jpg&w=384&q=75",
      "/darioMartinezKostyukCV.pdf",
      "/dario-asl.jpg",
      "/activities/salmorejotech-2026.jpg",
      "/certifications/aptis-esol-c1.pdf",
    ];

    for (const excludedPath of excludedPaths) {
      expect(
        unstable_doesMiddlewareMatch({
          config,
          nextConfig,
          url: excludedPath,
          headers: { "accept-language": "es-ES" },
          cookies: { NEXT_LOCALE: "es" },
        }),
        excludedPath,
      ).toBe(false);

      const response = proxy(
        new NextRequest(`https://vukio.dev${excludedPath}`, {
          headers: {
            "accept-language": "es-ES",
            cookie: "NEXT_LOCALE=es",
          },
        }),
      );
      expect(response.status, excludedPath).toBe(200);
      expect(response.headers.get("location"), excludedPath).toBeNull();
    }
  });
});
