"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Props = {
  email: string;
  className?: string;
  /** `short` is an optional visible label; `copy` then names the button, and contains it (WCAG 2.5.3). */
  labels: { copy: string; copied: string; failed: string; short?: string };
};

const subscribe = () => () => {};

// Copies the email address. Until hydration it stays invisible and disabled,
// so readers without JS never meet a button that does nothing. The accessible
// name contains the visible text in every state (WCAG 2.5.3), and the live
// region announces the result.
export function CopyEmail({ email, className, labels }: Props) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };

  const status = state === "copied" ? labels.copied : state === "failed" ? labels.failed : "";

  return (
    <>
      <button
        type="button"
        className={className ? `${className} needs-js` : "needs-js"}
        onClick={copy}
        disabled={!ready}
        style={ready ? undefined : { visibility: "hidden" }}
        aria-label={!status && labels.short ? labels.copy : undefined}
      >
        {status || labels.short || labels.copy}
      </button>
      <span className="a11y-only" aria-live="polite">
        {status}
      </span>
    </>
  );
}
