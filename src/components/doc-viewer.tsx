"use client";

import { ExternalLink, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const OFF = "companion-doc-viewer-off";

/** The address of a Google Sheet, Drive folder or Drive file that may be shown inside a page. Apps Script and SEEK refuse that. */
export function embedUrl(href: string) {
  let url: URL;
  try { url = new URL(href); } catch { return ""; }
  const id = url.pathname.match(/\/(?:spreadsheets\/d|drive\/folders|file\/d)\/([\w-]{20,})/)?.[1];
  if (!id) return "";
  if (url.host === "docs.google.com") {
    const gid = url.searchParams.get("gid") || url.hash.match(/gid=(\d+)/)?.[1];
    return `https://docs.google.com/spreadsheets/d/${id}/preview${gid ? `?gid=${gid}` : ""}`;
  }
  if (url.host !== "drive.google.com") return "";
  return url.pathname.includes("/folders/") ? `https://drive.google.com/embeddedfolderview?id=${id}#list` : `https://drive.google.com/file/d/${id}/preview`;
}

/** Safari, Firefox and Brave keep the Google sign-in away from a page inside a page, so there a new tab is the only way. */
function canShow() {
  if (!/Chrome\/\d/.test(navigator.userAgent) || "brave" in navigator) return false;
  try { return localStorage.getItem(OFF) !== "1"; } catch { return true; }
}

/** Opens links marked with data-iitm over the page instead of in a new tab, for students signed in to Google with their IITM account. */
export function DocViewer() {
  const [doc, setDoc] = useState<{ title: string; href: string; src: string } | null>(null);
  const box = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>("a[data-iitm]");
      const src = link && canShow() ? embedUrl(link.href) : "";
      if (!link || !src) return;
      event.preventDefault();
      setDoc({ title: link.dataset.iitm || "Resource", href: link.href, src });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  useEffect(() => { if (doc && !box.current?.open) box.current?.showModal(); }, [doc]);

  const close = () => box.current?.close();
  return (
    <dialog ref={box} aria-label={doc?.title || "Resource"} onClose={() => setDoc(null)}
      className="m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden border-0 bg-surface p-0 text-ink backdrop:bg-black/50 sm:m-auto sm:h-[94dvh] sm:w-[min(96vw,90rem)] sm:rounded-2xl sm:border sm:border-line">
      {doc && (
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2 sm:px-4">
            <h2 className="min-w-0 flex-1 truncate font-sans text-base font-semibold">{doc.title}</h2>
            <a href={doc.href} target="_blank" rel="noreferrer" onClick={close} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-sm text-on-accent"><ExternalLink aria-hidden="true" className="size-4" />New tab</a>
            <button type="button" aria-label="Close" onClick={close} className="grid size-10 shrink-0 place-items-center rounded-full border border-line hover:bg-hover"><X aria-hidden="true" className="size-4" /></button>
          </div>
          <iframe title={doc.title} src={doc.src} className="min-h-0 w-full flex-1 bg-white" />
          <p className="border-t border-line px-3 py-2 text-xs leading-5 text-muted sm:px-4">
            Shows only if this browser is signed in to Google with your IITM student account. Blank or no access? Use New tab.{" "}
            <button type="button" className="text-accent underline underline-offset-2" onClick={() => { try { localStorage.setItem(OFF, "1"); } catch { /* asked again next time */ } window.open(doc.href, "_blank", "noopener"); close(); }}>Always use a new tab</button>
          </p>
        </div>
      )}
    </dialog>
  );
}
