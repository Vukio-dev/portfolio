import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, test } from "vitest";
import nextConfig from "@/next.config";
import { config, proxy } from "./proxy";

describe("Root / locale negotiation proxy (HTTP Seam)", () => {
  test("redirects headerless root requests to /en with 307, Vary header, and preserves URL fragments and query params", () => {
    for (const request of [
      new Request("https://vukio.dev/"),
      new NextRequest("https://vukio.dev/"),
    ]) {
      const response = proxy(request);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("https://vukio.dev/en");
      expect(response.headers.get("vary")).toBe("Accept-Language, Cookie");
    }

    const fragmentResponse = proxy(new Request("https://vukio.dev/#projects"));
    expect(fragmentResponse.status).toBe(307);
    expect(fragmentResponse.headers.get("location")).toBe(
      "https://vukio.dev/en#projects",
    );
    expect(fragmentResponse.headers.get("vary")).toBe(
      "Accept-Language, Cookie",
    );

    const queryFragmentResponse = proxy(
      new Request("https://vukio.dev/?ref=cv#proyectos"),
    );
    expect(queryFragmentResponse.status).toBe(307);
    expect(queryFragmentResponse.headers.get("location")).toBe(
      "https://vukio.dev/en?ref=cv#proyectos",
    );
    expect(queryFragmentResponse.headers.get("vary")).toBe(
      "Accept-Language, Cookie",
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
      const response = proxy(
        new Request("https://vukio.dev/", {
          headers: { "accept-language": acceptLanguage },
        }),
      );
      expect(response.status, acceptLanguage).toBe(307);
      expect(response.headers.get("location"), acceptLanguage).toBe(
        "https://vukio.dev/es",
      );
      expect(response.headers.get("vary"), acceptLanguage).toBe(
        "Accept-Language, Cookie",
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
      const response = proxy(
        new Request("https://vukio.dev/", {
          headers: { "accept-language": acceptLanguage },
        }),
      );
      expect(response.status, acceptLanguage).toBe(307);
      expect(response.headers.get("location"), acceptLanguage).toBe(
        "https://vukio.dev/en",
      );
      expect(response.headers.get("vary"), acceptLanguage).toBe(
        "Accept-Language, Cookie",
      );
    }
  });

  test("honors valid NEXT_LOCALE cookie over Accept-Language and ignores invalid or malformed cookie values", () => {
    const webRequestSpanishCookie = proxy(
      new Request("https://vukio.dev/", {
        headers: {
          cookie: "theme=dark; NEXT_LOCALE=es; foo=bar",
          "accept-language": "en-US,en;q=0.9",
        },
      }),
    );
    expect(webRequestSpanishCookie.status).toBe(307);
    expect(webRequestSpanishCookie.headers.get("location")).toBe(
      "https://vukio.dev/es",
    );
    expect(webRequestSpanishCookie.headers.get("vary")).toBe(
      "Accept-Language, Cookie",
    );

    const nextRequestSpanishCookie = new NextRequest("https://vukio.dev/", {
      headers: { "accept-language": "en-US,en;q=0.9" },
    });
    nextRequestSpanishCookie.cookies.set("NEXT_LOCALE", "es");
    const nextRequestResponse = proxy(nextRequestSpanishCookie);
    expect(nextRequestResponse.status).toBe(307);
    expect(nextRequestResponse.headers.get("location")).toBe(
      "https://vukio.dev/es",
    );
    expect(nextRequestResponse.headers.get("vary")).toBe(
      "Accept-Language, Cookie",
    );

    const englishCookieOverride = proxy(
      new Request("https://vukio.dev/", {
        headers: {
          cookie: "NEXT_LOCALE=en",
          "accept-language": "es-ES,es;q=0.9",
        },
      }),
    );
    expect(englishCookieOverride.status).toBe(307);
    expect(englishCookieOverride.headers.get("location")).toBe(
      "https://vukio.dev/en",
    );
    expect(englishCookieOverride.headers.get("vary")).toBe(
      "Accept-Language, Cookie",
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
      const toSpanish = proxy(
        new Request("https://vukio.dev/", {
          headers: { cookie, "accept-language": "es-ES" },
        }),
      );
      expect(toSpanish.status, cookie).toBe(307);
      expect(toSpanish.headers.get("location"), cookie).toBe(
        "https://vukio.dev/es",
      );
      expect(toSpanish.headers.get("vary"), cookie).toBe(
        "Accept-Language, Cookie",
      );

      const toEnglishFallback = proxy(
        new Request("https://vukio.dev/", {
          headers: { cookie, "accept-language": "fr-FR" },
        }),
      );
      expect(toEnglishFallback.status, cookie).toBe(307);
      expect(toEnglishFallback.headers.get("location"), cookie).toBe(
        "https://vukio.dev/en",
      );
      expect(toEnglishFallback.headers.get("vary"), cookie).toBe(
        "Accept-Language, Cookie",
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
    }

    const directPassThroughPaths = [
      "/es",
      "/en",
      "/brand",
      "/darioMartinezKostyukCV.pdf",
      "/activities/salmorejotech-2026.jpg",
      "/certifications/aptis-esol-c1.pdf",
    ];

    for (const path of directPassThroughPaths) {
      const response = proxy(
        new Request(`https://vukio.dev${path}`, {
          headers: {
            "accept-language": "es-ES",
            cookie: "NEXT_LOCALE=es",
          },
        }),
      );
      expect(response.status, path).toBe(200);
      expect(response.headers.get("location"), path).toBeNull();
    }
  });
});
