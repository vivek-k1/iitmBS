import type { MouseEvent } from "react";

type Entry = { key: string; index: number; url: string | null };
type Nav = { currentEntry: Entry | null; entries: () => Entry[]; traverseTo: (key: string) => unknown };

/**
 * onClick of a back link: opens the page the visitor came from, where they left it. Tabs of the same page are skipped.
 * Without a page of this site before it (a shared link, Google) the link opens its own address.
 */
export function goBack(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const nav = (window as unknown as { navigation?: Nav }).navigation;
  if (nav?.currentEntry) {
    const here = nav.currentEntry.index;
    const before = nav.entries().filter((entry) => entry.index < here && entry.url && new URL(entry.url).pathname !== window.location.pathname).pop();
    if (!before) return;
    event.preventDefault();
    nav.traverseTo(before.key);
  } else if (window.history.length > 1 && document.referrer.startsWith(window.location.origin)) {
    event.preventDefault();
    window.history.back();
  }
}
