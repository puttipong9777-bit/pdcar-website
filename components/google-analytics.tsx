"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const measurementIdPattern = /^G-[A-Z0-9]+$/;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  const initialPath = useRef(pathname);
  const valid = measurementIdPattern.test(measurementId);

  useEffect(() => {
    if (!valid || pathname === initialPath.current) return;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const send = () => {
      if (typeof window.gtag === "function") {
        window.gtag("config", measurementId, { page_path: pathname });
        return;
      }
      attempts += 1;
      if (attempts < 20) timer = setTimeout(send, 100);
    };
    send();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [pathname, measurementId, valid]);

  if (!valid) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${measurementId}');`}
      </Script>
    </>
  );
}
