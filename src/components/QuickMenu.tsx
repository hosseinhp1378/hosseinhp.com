"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from "react";
import type { QuickMenuData } from "./QuickMenuDialog";

// The Quick menu (WORLD.md, "Extras"): Ctrl K or ⌘K anywhere, or this button
// in the footer, opens a menu to jump to any place or page, copy the email,
// and turn Lite mode on or off. The menu's code loads when the browser is
// idle, so the first open is instant. Until the page runs, the button stays
// hidden and disabled, so nobody meets a button that does nothing.

type Dialog = ComponentType<QuickMenuData & { home: boolean; onClose: () => void }>;
const load = () => import("./QuickMenuDialog").then((m) => m.QuickMenuDialog);

const noChange = () => () => {};
const onMac = () => {
  const platform = (navigator as Navigator & { userAgentData?: { platform: string } }).userAgentData?.platform ?? navigator.platform;
  return /mac|iphone|ipad/i.test(platform);
};

export function QuickMenu(data: QuickMenuData) {
  const ready = useSyncExternalStore(noChange, () => true, () => false);
  const mac = useSyncExternalStore(noChange, onMac, () => false);
  const home = usePathname() === "/";
  const [Dialog, setDialog] = useState<Dialog | null>(null);
  const [open, setOpen] = useState(false);
  const isOpen = useRef(false);

  const toggle = useCallback(() => {
    if (isOpen.current) {
      document.querySelector<HTMLDialogElement>("dialog.qm")?.close();
      return;
    }
    // one dialog at a time: not over the Map
    if (document.querySelector("dialog[open]")) return;
    isOpen.current = true;
    load().then(
      (d) => {
        setDialog(() => d);
        setOpen(true);
      },
      // its script didn't arrive: the next press tries again
      () => {
        isOpen.current = false;
      },
    );
  }, []);

  useEffect(() => {
    // The menu's code, fetched once the browser is idle. The footer stays for
    // the whole visit, so this never needs cancelling; if it fails, a press
    // fetches it again.
    const prefetch = () => load().catch(() => null);
    if (typeof requestIdleCallback === "function") requestIdleCallback(prefetch, { timeout: 4000 });
    else setTimeout(prefetch, 2000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      e.preventDefault();
      toggle();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [toggle]);

  return (
    <>
      <button
        type="button"
        className="btn btn-quiet qm-open needs-js"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={toggle}
        disabled={!ready}
        style={ready ? undefined : { visibility: "hidden" }}
      >
        {data.labels.label}
        <kbd>{mac ? data.labels.keysMac : data.labels.keysOther}</kbd>
      </button>
      {Dialog && open && (
        <Dialog
          {...data}
          home={home}
          onClose={() => {
            isOpen.current = false;
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
