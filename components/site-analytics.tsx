"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { campaignAttributionFromSearch, type AnalyticsAttribution, type AnalyticsEventName } from "@/lib/site-analytics/types";

const sessionKey = "pdcar.analytics.session.v1";
const attributionKey = "pdcar.analytics.attribution.v1";

function sessionId() {
  try {
    const existing = window.sessionStorage.getItem(sessionKey);
    if (existing) return existing;
    const created = crypto.randomUUID();
    window.sessionStorage.setItem(sessionKey, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}

function sessionAttribution(): AnalyticsAttribution {
  try {
    const existing = window.sessionStorage.getItem(attributionKey);
    if (existing) return JSON.parse(existing) as AnalyticsAttribution;
    const attribution = campaignAttributionFromSearch(new URLSearchParams(window.location.search));
    if (Object.keys(attribution).length) window.sessionStorage.setItem(attributionKey, JSON.stringify(attribution));
    return attribution;
  } catch {
    return {};
  }
}

const ga4EventNames = new Set<AnalyticsEventName>(["vehicle_view", "gallery_swipe", "phone_click", "line_click"]);

function placementParam(value: string | undefined) {
  if (!value || !/^[a-z0-9_]{1,40}$/.test(value)) return undefined;
  return value;
}

function forwardToGa4(eventName: AnalyticsEventName, carId?: string, placement?: string) {
  if (!ga4EventNames.has(eventName) || typeof window.gtag !== "function") return;
  const params: Record<string, string> = {};
  if (carId) params.car_id = carId;
  const safePlacement = placementParam(placement);
  if (safePlacement) params.placement = safePlacement;
  window.gtag("event", eventName, params);
}

function sendCollect(body: string) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon("/api/analytics/collect", new Blob([body], { type: "application/json" }));
    }
  } catch {
    // Analytics must never interrupt a visitor's browsing session.
  }
}

function currentVehicleForContact(): string | undefined {
  // Read the rendered page at click time, not a remembered vehicle from a previous route.
  // During navigation the URL can change before the old page disappears, so require
  // its server-rendered identifier to match the current URL before attributing a click.
  const match = /^\/cars\/([^/]+)\/?$/.exec(window.location.pathname);
  if (!match) return undefined;
  const page = document.querySelector<HTMLElement>("main[data-analytics-vehicle]");
  try {
    if (!page || decodeURIComponent(match[1]) !== page.dataset.analyticsIdentifier) return undefined;
  } catch {
    return undefined;
  }
  return page.dataset.analyticsVehicle;
}

export function trackSiteEvent(eventName: AnalyticsEventName, carId?: string, explicitPath?: string, placement?: string) {
  if (typeof window === "undefined" || document.documentElement.dataset.siteAnalytics !== "enabled") return;
  forwardToGa4(eventName, carId, placement);
  const payload = {
    eventId: crypto.randomUUID(),
    sessionId: sessionId(),
    eventName,
    path: explicitPath || window.location.pathname,
    ...(carId ? { carId } : {}),
    ...sessionAttribution()
  };
  const body = JSON.stringify(payload);
  void fetch("/api/analytics/collect", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body
  }).catch(() => sendCollect(body));
}

export function SiteAnalytics({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const lastPath = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!enabled || lastPath.current === pathname || pathname.startsWith("/admin") || pathname.startsWith("/article-admin")) return;
    lastPath.current = pathname;
    trackSiteEvent("page_view", undefined, pathname);
  }, [enabled, pathname]);

  useEffect(() => {
    if (!enabled) return;
    const handleClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-analytics]") : null;
      const eventName = target?.dataset.analytics as AnalyticsEventName | undefined;
      if (!eventName || !target) return;
      const contactEvent = eventName === "phone_click" || eventName === "line_click";
      trackSiteEvent(
        eventName,
        target.dataset.analyticsCar || (contactEvent ? currentVehicleForContact() : undefined),
        undefined,
        target.dataset.analyticsPlacement
      );
    };
    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, [enabled]);

  return null;
}
