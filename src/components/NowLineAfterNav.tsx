"use client";

import { useLayoutEffect } from "react";
import { fillNowLine, type NowData } from "@/lib/now-line";

/**
 * The now line's inline script runs when the page loads. When the client
 * router renders the home page, that script never runs, so this fills the line
 * instead, before the paint.
 */
export function NowLineAfterNav({ data }: { data: NowData }) {
  useLayoutEffect(() => {
    if (!document.getElementById("now-line")?.hasChildNodes()) fillNowLine(data);
  }, [data]);
  return null;
}
