"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { PlaceId, QuickMenuUi } from "@/content/types";
import { jumpTo } from "@/lib/jump";
import { isLite, LITE_TOGGLE } from "@/lib/lite";
import { setSound, soundOn, soundWorks } from "@/sound/bus";

// The Quick menu's dialog (src/components/QuickMenu.tsx opens it): a search
// field over one list of places, pages and actions. The focus stays in the
// field: the arrows move through the list and Enter runs the marked item, as in
// the APG's combobox with a listbox popup. Sound and Lite mode are on the list
// only on the home page, where the world is.

export type QuickMenuData = {
  labels: QuickMenuUi & { close: string; copy: string; copied: string; copyFailed: string };
  places: { id: PlaceId; label: string; words: string }[];
  pages: { href: string; label: string }[];
  email: string;
};

type Item = { group: 0 | 1 | 2; label: string; words: string; run: () => void };

export function QuickMenuDialog({ labels, places, pages, email, home, onClose }: QuickMenuData & { home: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState("");
  const id = useId();
  const router = useRouter();

  // Open on mount. Closing unmounts it (onClose), and the unmount closes the
  // dialog and gives the focus back where it was, without a scroll.
  useEffect(() => {
    const d = dialog.current;
    const back = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    d?.showModal();
    field.current?.focus();
    return () => {
      if (d?.open) d.close();
      back?.focus({ preventScroll: true });
    };
  }, []);

  const close = onClose;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(labels.copied);
    } catch {
      setCopied(labels.copyFailed);
    }
  };
  // "Copied" stays for a moment, then the item reads as before
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(""), 2400);
    return () => window.clearTimeout(t);
  }, [copied]);

  const lite = home && isLite();
  const items: Item[] = [
    ...places.map((p): Item => ({
      group: 0,
      label: p.label,
      words: p.words,
      run: () => {
        close();
        if (home) jumpTo(p.id);
        else router.push(`/#${p.id}`);
      },
    })),
    ...pages.map((p): Item => ({
      group: 1,
      label: p.label,
      words: "",
      run: () => {
        close();
        router.push(p.href);
      },
    })),
    // it still matches "copy" while it reads "Copied"
    { group: 2, label: copied || labels.copy, words: `${labels.copy} ${email}`, run: () => void copy() },
  ];
  // sound plays only in the world, so not in Lite mode either
  if (home && !lite && soundWorks()) {
    items.push({
      group: 2,
      label: soundOn() ? labels.soundOff : labels.soundOn,
      words: "",
      run: () => {
        close();
        setSound(!soundOn());
      },
    });
  }
  if (home) {
    items.push({
      group: 2,
      label: lite ? labels.liteOff : labels.liteOn,
      words: "",
      run: () => {
        close();
        dispatchEvent(new Event(LITE_TOGGLE));
      },
    });
  }

  // Every word typed must appear in the item's name or its other words.
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((it) => words.every((w) => `${it.label} ${it.words}`.toLowerCase().includes(w)));
  const at = Math.min(active, shown.length - 1);
  const optionId = (it: Item) => `${id}-o${items.indexOf(it)}`;

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!shown.length) return;
      const next = (at + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length;
      setActive(next);
      document.getElementById(optionId(shown[next]))?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      shown[at]?.run();
    }
  };

  return (
    <dialog
      ref={dialog}
      className="qm"
      aria-labelledby={`${id}-h`}
      // Escape: closed through the parent at once. The native close event comes
      // a moment later, and a Ctrl K in between would find the menu still open.
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(e) => {
        // a click on the backdrop closes it
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="qm-in">
        <div className="qm-top">
          <h2 id={`${id}-h`}>{labels.label}</h2>
          <button className="btn btn-quiet" type="button" onClick={close}>
            {labels.close}
          </button>
        </div>
        <input
          ref={field}
          className="qm-search"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={shown.length ? optionId(shown[at]) : undefined}
          aria-label={labels.search}
          placeholder={labels.search}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKey}
        />
        <div className="qm-list" role="listbox" id={`${id}-list`} aria-label={labels.label}>
          {[labels.places, labels.pages, labels.actions].map((name, g) => {
            const group = shown.filter((it) => it.group === g);
            if (!group.length) return null;
            return (
              <div role="group" aria-labelledby={`${id}-g${g}`} key={name}>
                <div role="presentation" id={`${id}-g${g}`} className="qm-g">
                  {name}
                </div>
                {group.map((it) => (
                  <div
                    key={optionId(it)}
                    id={optionId(it)}
                    role="option"
                    aria-selected={it === shown[at]}
                    className="qm-o"
                    // the focus stays in the field
                    onMouseDown={(e) => e.preventDefault()}
                    onPointerMove={() => setActive(shown.indexOf(it))}
                    onClick={it.run}
                  >
                    {it.label}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        <p className="qm-empty" aria-live="polite">
          {shown.length ? "" : labels.empty}
        </p>
        <span className="a11y-only" aria-live="polite">
          {copied}
        </span>
      </div>
    </dialog>
  );
}
