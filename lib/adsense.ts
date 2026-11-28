// Google AdSense publisher ID — single source of truth, used by the
// verification meta tag (app/layout.tsx) and the ad script
// (components/AdSenseScript.tsx). Must match the line in public/ads.txt
// ("pub-7027967861765174", the same ID without the "ca-" prefix).
export const ADSENSE_CLIENT = "ca-pub-7027967861765174";

export const ADSENSE_SCRIPT_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
