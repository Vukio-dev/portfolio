import { NextRequest, NextResponse, type ProxyConfig } from "next/server";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/domain/locale";

const LOCALE_COOKIE_NAME = "NEXT_LOCALE";
const VARY_HEADER_VALUE = "Accept-Language, Cookie";
const LANGUAGE_TAG_PATTERN = /^[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*$/;
const QUALITY_VALUE_PATTERN = /^(?:0(?:\.\d+)?|1(?:\.0+)?)$/;

function negotiateAcceptLanguage(headerValue: string | null): Locale {
  if (!headerValue) {
    return DEFAULT_LOCALE;
  }

  let bestLocale: Locale = DEFAULT_LOCALE;
  let bestWeight = 0;

  for (const entry of headerValue.split(",")) {
    const [rawTag, ...rawParams] = entry.trim().split(";");
    const tag = rawTag?.trim() ?? "";
    if (!LANGUAGE_TAG_PATTERN.test(tag)) {
      continue;
    }

    let weight = 1;
    let seenQuality = false;
    let validParams = true;

    for (const rawParam of rawParams) {
      const param = rawParam.trim();
      const equalsIndex = param.indexOf("=");
      if (!param || equalsIndex <= 0) {
        validParams = false;
        break;
      }

      const key = param.slice(0, equalsIndex).trim().toLowerCase();
      const value = param.slice(equalsIndex + 1).trim();
      if (key === "q") {
        if (seenQuality || !QUALITY_VALUE_PATTERN.test(value)) {
          validParams = false;
          break;
        }
        seenQuality = true;
        weight = Number(value);
      } else if (!value) {
        validParams = false;
        break;
      }
    }

    if (!validParams || weight <= 0) {
      continue;
    }

    const primarySubtag = tag.split("-")[0]!.toLowerCase();
    if (isLocale(primarySubtag) && weight > bestWeight) {
      bestWeight = weight;
      bestLocale = primarySubtag;
    }
  }

  return bestLocale;
}

function resolveRequestLocale(request: NextRequest): Locale {
  const cookieLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  if (cookieLocale && isLocale(cookieLocale)) {
    return cookieLocale;
  }

  return negotiateAcceptLanguage(request.headers.get("accept-language"));
}

export function proxy(request: NextRequest | Request): NextResponse {
  const nextRequest =
    "cookies" in request && request.cookies ? request : new NextRequest(request);
  const redirectUrl = new URL(nextRequest.url);
  if (redirectUrl.pathname !== "/") {
    return NextResponse.next();
  }

  redirectUrl.pathname = `/${resolveRequestLocale(nextRequest)}`;

  return NextResponse.redirect(redirectUrl, {
    status: 307,
    headers: {
      Vary: VARY_HEADER_VALUE,
    },
  });
}

export const config: ProxyConfig = {
  matcher: "/",
};
