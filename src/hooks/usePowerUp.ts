import { useCallback, useEffect, useRef, useState } from "react";
import { AWAY_MS } from "./useConversation";

/**
 * Shows the power-up screen on a fresh load, and again after a long time away
 * (installed iPhone apps usually resume instead of reloading).
 * Call before useConversation so this listener runs first and holds her greeting.
 */
export function usePowerUp(enabled: boolean) {
  const [booting, setBooting] = useState(enabled);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  useEffect(() => {
    let hiddenAt = 0;
    const onVis = () => {
      if (document.visibilityState === "hidden") hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > AWAY_MS && enabledRef.current) setBooting(true);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const finish = useCallback(() => setBooting(false), []);
  return { booting, finish };
}
