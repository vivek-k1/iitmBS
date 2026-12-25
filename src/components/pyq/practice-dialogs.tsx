"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/** Small confirm box on the native <dialog>, so focus, Escape and the backdrop work without extra code. */
export function PracticeDialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const node = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !node.current?.open) node.current?.showModal();
    if (!open && node.current?.open) node.current.close();
  }, [open]);
  return (
    <dialog ref={node} aria-label={title} onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-black/50">
      {open && <div className="p-5"><h2 className="text-xl">{title}</h2>{children}</div>}
    </dialog>
  );
}

export function DialogActions({ confirm, cancel, onConfirm, onCancel }: { confirm: string; cancel: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="mt-5 flex flex-wrap justify-end gap-2">
      <button type="button" autoFocus className="min-h-11 rounded-full border border-line px-4 text-sm hover:bg-hover" onClick={onCancel}>{cancel}</button>
      <button type="button" className="min-h-11 rounded-full bg-accent px-4 text-sm text-on-accent" onClick={onConfirm}>{confirm}</button>
    </div>
  );
}

/** `phone`: only on small screens, where the button for it has no room. */
export type MenuItem = { label: string; onSelect?: () => void; href?: string; phone?: boolean };

/** Rare or destructive actions, kept away from the controls used on every question. */
export function MoreMenu({ items }: { items: MenuItem[] }) {
  const row = "flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-hover";
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger aria-label="More options" className="grid size-9 shrink-0 place-items-center rounded-full border border-line hover:bg-hover">
        <MoreHorizontal aria-hidden="true" className="size-4" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={6} className="z-[60] min-w-52 rounded-xl border border-line bg-surface p-1 text-ink shadow-xl">
          {items.map((item) => item.href ? (
            <Menu.Item key={item.label} asChild className={row}><a href={item.href} target="_blank" rel="noreferrer">{item.label}</a></Menu.Item>
          ) : (
            <Menu.Item key={item.label} className={`${row} ${item.phone ? "sm:hidden" : ""}`} onSelect={item.onSelect}>{item.label}</Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
