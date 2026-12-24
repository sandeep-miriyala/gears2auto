"use client";

import Script from "next/script";

// Baked in by default (sandeep-miriyala's GA4 property for this site). Still
// overridable at build time via NEXT_PUBLIC_GA_ID (see README "Google Analytics"
// section) if this project is ever reused for a different site/owner.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-L5X9D9MV6Z";

export default function GoogleAnalytics() {
  if (!GA_ID) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
}
