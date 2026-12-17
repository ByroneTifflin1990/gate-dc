import { useEffect, type RefObject } from "react";

/** Closes a popover on Escape or on a click outside it, and returns focus to its trigger on Escape. */
export function useDismiss(open: boolean, close: () => void, ref: RefObject<HTMLElement>, trigger?: RefObject<HTMLElement>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        trigger?.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, close, ref, trigger]);
}
