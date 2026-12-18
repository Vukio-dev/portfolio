"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { SUPPORTED_LOCALES, type Locale } from "@/domain/locale";
import { buildLocaleSwitchHref } from "./portfolio-ui-copy";

const LOCALE_COOKIE_ATTRIBUTES = "Path=/; Max-Age=31536000; SameSite=Lax";
const hashListeners = new Set<() => void>();

function notifyHashListeners() {
  for (const listener of hashListeners) {
    listener();
  }
}

function subscribeLocationHash(callback: () => void): () => void {
  hashListeners.add(callback);
  if (typeof window === "undefined") {
    return () => {
      hashListeners.delete(callback);
    };
  }

  let pendingSync: ReturnType<typeof setTimeout> | null = null;
  const handleClick = (event: MouseEvent) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    if (!event.target.closest("a[href^='#']")) return;
    if (pendingSync !== null) clearTimeout(pendingSync);
    pendingSync = setTimeout(() => {
      pendingSync = null;
      callback();
    }, 0);
  };

  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  window.addEventListener("click", handleClick);

  return () => {
    hashListeners.delete(callback);
    if (pendingSync !== null) clearTimeout(pendingSync);
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
    window.removeEventListener("click", handleClick);
  };
}

function getLocationHashSnapshot(): string {
  return typeof window === "undefined" ? "" : window.location.hash;
}

function getServerLocationHashSnapshot(): string {
  return "";
}

export interface LocaleSwitcherProps {
  readonly locale: Locale;
  readonly ariaLabel: string;
}

export function LocaleSwitcher({ locale, ariaLabel }: LocaleSwitcherProps) {
  const activeHash = useSyncExternalStore(
    subscribeLocationHash,
    getLocationHashSnapshot,
    getServerLocationHashSnapshot,
  );

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex h-9 shrink-0 items-center gap-0.5 rounded-[10px] border border-border-default bg-surface-2 p-0.5"
    >
      {SUPPORTED_LOCALES.map((targetLocale) => {
        const isActive = targetLocale === locale;
        const href = buildLocaleSwitchHref(targetLocale, activeHash);
        return (
          <Link
            key={targetLocale}
            href={href}
            hrefLang={targetLocale}
            aria-current={isActive ? "page" : undefined}
            onPointerEnter={notifyHashListeners}
            onFocus={notifyHashListeners}
            onClick={(event) => {
              const resolvedHref = buildLocaleSwitchHref(
                targetLocale,
                window.location.hash,
              );
              if (event.currentTarget.getAttribute("href") !== resolvedHref) {
                event.currentTarget.setAttribute("href", resolvedHref);
              }
              notifyHashListeners();
              document.cookie = `NEXT_LOCALE=${targetLocale}; ${LOCALE_COOKIE_ATTRIBUTES}`;
            }}
            className={`inline-flex h-full items-center justify-center rounded-[8px] border px-2 font-mono text-xs font-semibold transition-[background-color,color,border-color,transform] duration-150 ease-brand active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring-focus motion-reduce:transition-none motion-reduce:active:scale-100 ${
              isActive
                ? "border-border-default bg-surface-1 text-foreground dark:bg-surface-3"
                : "border-transparent text-muted hover:bg-accent-soft hover:text-foreground"
            }`}
          >
            {targetLocale.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
