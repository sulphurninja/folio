"use client";

import { useEffect } from "react";

/**
 * Discourages screenshots and copying in the reader. A web page cannot block
 * the operating system's screenshot keys outright, so this makes capture
 * pointless instead:
 *  - the pages blur whenever the window loses focus or the tab is hidden, which
 *    is what happens when Snipping Tool / Win+Shift+S or a screen recorder's
 *    overlay opens, so the capture shows a blur;
 *  - Print Screen blurs the pages and wipes the clipboard image it just took;
 *  - right-click, image dragging, text selection, Ctrl/Cmd+S and Ctrl/Cmd+P are off;
 *  - printing the page prints nothing (see globals.css).
 * Every reader stage carries data-reader; the blur is applied by CSS on
 * html.capture-shield.
 */
export function CaptureGuard() {
  useEffect(() => {
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const shield = (ms?: number) => {
      root.classList.add("capture-shield");
      clearTimeout(timer);
      if (ms) timer = setTimeout(() => root.classList.remove("capture-shield"), ms);
    };
    const unshield = () => {
      clearTimeout(timer);
      root.classList.remove("capture-shield");
    };
    const wipeClipboard = () => {
      navigator.clipboard?.writeText("").catch(() => {});
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (e.key === "PrintScreen") {
        shield(1500);
        wipeClipboard();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (key === "s" || key === "p")) {
        e.preventDefault();
        return;
      }
      // Win+Shift+S and Cmd+Shift+3/4/5: blur straight away, before the overlay draws.
      if (e.shiftKey && (e.metaKey || e.key === "Meta") && ["s", "3", "4", "5"].includes(key)) shield(2500);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen") {
        shield(1500);
        wipeClipboard();
      }
    };
    const onVisibility = () => (document.hidden ? shield() : unshield());
    const onBlur = () => shield();
    const block = (e: Event) => e.preventDefault();
    const onDragStart = (e: DragEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.("[data-reader]")) e.preventDefault();
    };

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", unshield);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", onDragStart);
    document.addEventListener("copy", block);
    return () => {
      clearTimeout(timer);
      unshield();
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", unshield);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("copy", block);
    };
  }, []);

  return (
    <div className="capture-shield-note" aria-hidden>
      <p>PrimeCrest · Protected edition</p>
    </div>
  );
}
