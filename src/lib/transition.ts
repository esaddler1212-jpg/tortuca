import { flushSync } from "react-dom";

let latest = 0;

/**
 * Apply a state change as a view transition, so the orb and its satellites
 * glide between layouts. Older browsers and Reduce Motion just switch.
 */
export function withTransition(update: () => void): void {
  if (!document.startViewTransition || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }
  const root = document.documentElement;
  const run = ++latest;
  // The view-transition-names in index.css only apply while this is set.
  root.dataset.vt = "on";
  const transition = document.startViewTransition(() => flushSync(update));
  // A second tap skips the running transition, which rejects `ready`.
  transition.ready.catch(() => undefined);
  void transition.finished.finally(() => {
    if (run === latest) delete root.dataset.vt;
  });
}
