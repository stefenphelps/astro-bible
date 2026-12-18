export const translationMeta = [
	{ id: "esv", label: "ESV" },
	{ id: "kjv", label: "KJV" },
	{ id: "niv", label: "NIV" },
	{ id: "nlt", label: "NLT" },
] as const;

export type TranslationId = (typeof translationMeta)[number]["id"];

export const defaultTranslationId: TranslationId = "esv";

// The KJV source names this book "Psalms". Other editions use "Psalm".
export function bookPath(translation: string, slug: string) {
	if (slug === "psalm" || slug === "psalms") {
		slug = translation === "kjv" ? "psalms" : "psalm";
	}
	return translation === defaultTranslationId ? `/${slug}/` : `/${translation}/${slug}/`;
}

export const maxSelectionLength = 1200;
