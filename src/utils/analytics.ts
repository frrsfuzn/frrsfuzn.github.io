import { GA_MEASUREMENT_ID } from "@/constants/analytics";

type AnalyticsEvents = {
  page_view: {
    page_path: string;
    page_location: string;
    page_title: string;
    page_referrer: string;
  };
  social_click: {
    platform: "github" | "linkedin";
    link_url: string;
    link_location: "connect_button" | "header_icon";
    button_text: "Connect" | "GitHub" | "LinkedIn";
  };
};

type AnalyticsEventName = keyof AnalyticsEvents;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function ensureAnalyticsQueue() {
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ??
    ((...args: unknown[]) => {
      window.dataLayer?.push(args);
    });
}

export function trackAnalyticsEvent<EventName extends AnalyticsEventName>(
  eventName: EventName,
  parameters: AnalyticsEvents[EventName],
) {
  if (process.env.NODE_ENV !== "production") {
    return;
  }

  ensureAnalyticsQueue();

  window.dataLayer?.push({
    event: eventName,
    ...parameters,
  });

  window.gtag?.("event", eventName, {
    send_to: GA_MEASUREMENT_ID,
    ...parameters,
  });
}
