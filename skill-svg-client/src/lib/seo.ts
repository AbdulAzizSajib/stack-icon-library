// Must be the public domain. VERCEL_URL is unique to each deployment, so using it
// here points canonical and sitemap URLs at addresses search engines should not index.
const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://stacksymbols.vercel.app";

export const SITE_URL = rawSiteUrl.replace(/\/$/, "");

export const SITE_NAME = "Stack Symbols";

export const SITE_DESCRIPTION =
    "400+ free tech stack SVG icons. Pick yours, copy one URL, and paste it into your GitHub README or portfolio. No attribution required.";

export const SITE_TITLE = "Free Tech Stack SVG Icons for GitHub README";

export const SITE_KEYWORDS = [
    "svg icons",
    "tech stack icons",
    "developer icons",
    "free svg",
    "stack symbols",
    "programming language icons",
    "framework icons",
    "logo svg",
    "github readme icons",
];
