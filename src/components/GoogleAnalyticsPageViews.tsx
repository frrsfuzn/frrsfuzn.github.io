"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { GA_MEASUREMENT_ID } from "@/constants/analytics";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function GoogleAnalyticsPageViews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPage = useRef<string | null>(null);
  const previousPageLocation = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams.toString();
    const route = query ? `${pathname}?${query}` : pathname;

    if (lastTrackedPage.current === route) {
      return;
    }

    lastTrackedPage.current = route;

    const pagePath = `${window.location.pathname}${window.location.search}`;
    const pageLocation = `${window.location.origin}${pagePath}`;
    const pageReferrer = previousPageLocation.current ?? document.referrer;
    const pageTitle = document.title;

    previousPageLocation.current = pageLocation;

    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ??
      ((...args: unknown[]) => {
        window.dataLayer?.push(args);
      });

    window.dataLayer.push({
      event: "page_view",
      page_path: pagePath,
      page_location: pageLocation,
      page_title: pageTitle,
      page_referrer: pageReferrer,
    });

    window.gtag("event", "page_view", {
      send_to: GA_MEASUREMENT_ID,
      page_path: pagePath,
      page_location: pageLocation,
      page_title: pageTitle,
      page_referrer: pageReferrer,
    });
  }, [pathname, searchParams]);

  return null;
}

export default GoogleAnalyticsPageViews;
