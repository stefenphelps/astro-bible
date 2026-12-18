/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />
/// <reference types="@unplugin-pwa/core/info" />
/// <reference types="@unplugin-pwa/core/vanillajs" />

interface Window {
  __verseHighlightInit?: boolean;
}

// Supported at runtime by node-snackbar 0.1.16 but missing from its declarations.
interface SnackbarOptions {
  actionTextAria?: string;
}
