import {
  bookPath,
  defaultTranslationId,
  translationMeta,
} from "../content/translations";

const lastRead = "reading:last";
const navigation = performance.getEntriesByType("navigation")[0] as
  PerformanceNavigationTiming | undefined;

function readPosition(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

export function trackReading(
  verses: HTMLElement[],
  translation: string,
  slug: string,
) {
  const path = bookPath(translation, slug);
  const key = "reading:" + path;
  const header = document.querySelector("header")!;
  const saved = readPosition(key);

  // Leave explicit chapter links and history traversal to the browser.
  if (!location.hash && navigation?.type === "navigate" && saved) {
    const anchor = document.getElementById(saved.id);
    if (anchor && Number.isFinite(saved.offset)) {
      const offset =
        saved.width === innerWidth ? saved.offset : header.offsetHeight;
      scrollBy(0, anchor.getBoundingClientRect().top - offset);
    }
  }

  function save() {
    // Find the first verse still visible below the toolbar, even in long books.
    let low = 0;
    let high = verses.length - 1;
    const top = header.getBoundingClientRect().bottom;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (verses[mid]!.getBoundingClientRect().bottom <= top) low = mid + 1;
      else high = mid;
    }
    const verse = verses[low]!;
    const position = JSON.stringify({
      path,
      translation,
      id: verse.id,
      reference: `${verse.dataset.book} ${verse.dataset.chapter}:${verse.dataset.verse}`,
      offset: verse.getBoundingClientRect().top,
      width: innerWidth,
    });
    try {
      localStorage.setItem(key, position);
      localStorage.setItem(lastRead, position);
    } catch {
      // Reading still works when browser storage is full.
    }
  }

  let timer: number;
  addEventListener(
    "scroll",
    () => {
      clearTimeout(timer);
      timer = window.setTimeout(save, 250);
    },
    { passive: true },
  );
  addEventListener("pagehide", () => {
    clearTimeout(timer);
    save();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save();
  });
}

export function setupContinueLink(link: HTMLAnchorElement) {
  function update() {
    const saved = readPosition(lastRead);
    link.hidden = true;
    if (!saved || !/^\/(?:[a-z]+\/)?[a-z0-9-]+\/$/.test(saved.path)) return;
    const translation = translationMeta.find(
      ({ id }) => id === saved.translation,
    );
    if (
      !translation ||
      (!navigator.onLine && translation.id !== defaultTranslationId)
    )
      return;
    link.href = saved.path;
    link.querySelector("strong")!.textContent = saved.reference;
    link.querySelector("small")!.textContent = translation.label;
    link.hidden = false;
  }
  update();
  addEventListener("pageshow", update);
  addEventListener("online", update);
  addEventListener("offline", update);
}
