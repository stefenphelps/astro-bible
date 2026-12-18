import slugify from "slugify";
import { bibleByTranslation } from "./bibles";
import { bookPath, maxSelectionLength, translationMeta } from "./translations";

export function passage({
  translation,
  book,
  selection,
}: Record<string, string | undefined>) {
  const edition = translationMeta.find(({ id }) => id === translation);
  if (!book || !edition || !selection || selection.length > maxSelectionLength)
    return;
  const bible = bibleByTranslation[edition.id];
  const name = Object.keys(bible).find(
    (key) => slugify(key, { lower: true }) === book,
  );
  if (!name) return;

  const verses = [];
  let previous = 0;
  for (const pair of selection.split(",")) {
    if (!/^[1-9]\d{0,2}-[1-9]\d{0,2}$/.test(pair)) return;
    const [chapter, verse] = pair.split("-") as [string, string];
    const order = Number(chapter) * 1000 + Number(verse);
    const text = bible[name]?.[chapter]?.[verse];
    if (!text || order <= previous) return;
    previous = order;
    verses.push({ chapter, verse, text });
  }
  const first = verses[0]!;
  const reference = `${name} ${first.chapter}:${first.verse}`;
  const title = `${reference}${verses.length > 1 ? " +" + (verses.length - 1) : ""} (${edition.label})`;
  const path = bookPath(edition.id, book);
  return { name, edition, verses, reference, title, path };
}

export function excerpt(text: string, limit: number) {
  return text.length <= limit
    ? text
    : text.slice(0, limit).replace(/\s+\S*$/, "") + "…";
}
