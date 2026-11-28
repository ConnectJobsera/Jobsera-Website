"use client";

import { usePathname } from "next/navigation";
import { ADSENSE_SCRIPT_SRC } from "../lib/adsense";

// Loads the Google AdSense script once for the whole public site. With Auto
// ads switched on in the AdSense dashboard, this single script is all Google
// needs to place ads automatically — no ad units in the page code.
//
// A plain <script async> is used instead of next/script on purpose: AdSense
// does not support the extra data-nscript attribute next/script adds and
// logs a warning about it. React 19 hoists this tag into <head> and loads it
// only once, even across client-side page navigations.
//
// Not rendered on /admin pages, which are private and should never show ads.
// (Also add /admin as an excluded page in the AdSense dashboard, which
// covers the case of navigating from a public page into the admin panel.)
export default function AdSenseScript() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return <script async src={ADSENSE_SCRIPT_SRC} crossOrigin="anonymous" />;
}
