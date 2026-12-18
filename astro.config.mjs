import { defineConfig, envField } from "astro/config";
import sitemap from "@astrojs/sitemap";
import netlify from "@astrojs/netlify";
import { AstroPWAIntegration } from "@vite-pwa/astro";

// https://astro.build/config
export default defineConfig({
  site: "https://bible.stefenphelps.com",
  trailingSlash: "always",
  output: "server",
  compressHTML: true,
  prefetch: true,
  env: {
    schema: {
      OPENAI_API_KEY: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      OPENAI_KEY: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      OPENAI_MODEL: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
    },
  },
  integrations: [
    sitemap({ filter: (page) => new URL(page).pathname !== "/offline/" }),
    AstroPWAIntegration({
      // Layout registers the worker and prompts before activating an update.
      injectRegister: false,
      registerType: "prompt",
      includeManifestIcons: false,
      generateSW: {
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"],
        globIgnores: ["404.html", "{esv,kjv,niv,nlt}/**"],
        // Netlify adds dpl to hashed asset URLs for deploy skew protection.
        ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^dpl$/],
        urlManipulation: ({ url }) => {
          if (url.pathname !== "/esv" && !url.pathname.startsWith("/esv/")) {
            return [];
          }

          // Both ESV URL forms can use the same precached reading pages.
          const canonical = new URL(url);
          canonical.pathname = `${url.pathname.slice(4).replace(/\/$/, "")}/`;
          return [canonical];
        },
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request, sameOrigin }) =>
              sameOrigin && request.mode === "navigate",
            handler: "NetworkOnly",
            options: { precacheFallback: { fallbackURL: "/offline/" } },
          },
        ],
      },
      manifest: {
        id: "/",
        scope: "/",
        orientation: "portrait-primary",
        name: "The Simple Bible",
        short_name: "Bible",
        description: "Read the Bible in four translations, highlight verses, and read the ESV offline.",
        categories: ["books", "education", "religious"],
        screenshots: [
          {
            src: "/screenshots/home-dark.PNG",
            sizes: "1179x2556",
            type: "image/png",
            form_factor: "narrow",
            label: "Homescreen in dark mode",
          },
          {
            src: "/screenshots/home-light.PNG",
            sizes: "1179x2556",
            type: "image/png",
            form_factor: "narrow",
            label: "Homescreen in light mode",
          },
          {
            src: "/screenshots/verse-dark.PNG",
            sizes: "1179x2556",
            type: "image/png",
            form_factor: "narrow",
            label: "Genesis 1:2 in dark mode",
          },
          {
            src: "/screenshots/verse-light.PNG",
            sizes: "1179x2556",
            type: "image/png",
            form_factor: "narrow",
            label: "Genesis 1:2 in light mode",
          },
        ],
        start_url: "/",
        theme_color: "#292524",
        background_color: "#292524",
        display: "standalone",
        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
        ],
      },
    }),
  ],
  adapter: netlify(),
});
