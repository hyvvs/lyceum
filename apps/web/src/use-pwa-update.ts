import { useEffect, useRef, useState } from "react";

/** Browser-only, consent-based service worker updates; never loaded in Tauri. */
export function usePwaUpdate(): { needsRefresh: boolean; update: () => void } {
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const updatePending = useRef(false);
  const controllerCleanup = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (
      !import.meta.env.PROD ||
      import.meta.env.MODE === "desktop" ||
      !("serviceWorker" in navigator)
    )
      return;

    let active = true;
    let removeListeners: (() => void) | null = null;
    void navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((service) => {
        if (!active) return;
        registration.current = service;
        const showIfWaiting = () => {
          if (service.waiting && navigator.serviceWorker.controller) setNeedsRefresh(true);
        };
        let removeInstalling: (() => void) | null = null;
        const onUpdateFound = () => {
          removeInstalling?.();
          const installing = service.installing;
          if (!installing) return;
          const onStateChange = () => {
            if (installing.state === "installed") showIfWaiting();
            if (installing.state === "activated" || installing.state === "redundant") {
              removeInstalling?.();
              removeInstalling = null;
            }
          };
          installing.addEventListener("statechange", onStateChange);
          removeInstalling = () => installing.removeEventListener("statechange", onStateChange);
        };
        service.addEventListener("updatefound", onUpdateFound);
        removeListeners = () => {
          service.removeEventListener("updatefound", onUpdateFound);
          removeInstalling?.();
        };
        showIfWaiting();
        if (service.installing) onUpdateFound();
      })
      .catch(() => {
        // Unsupported or blocked service workers must not prevent web startup.
      });

    return () => {
      active = false;
      removeListeners?.();
      controllerCleanup.current?.();
      controllerCleanup.current = null;
      updatePending.current = false;
      registration.current = null;
    };
  }, []);

  const update = () => {
    const waiting = registration.current?.waiting;
    if (!waiting || updatePending.current) return;
    updatePending.current = true;
    const onControllerChange = () => {
      controllerCleanup.current?.();
      controllerCleanup.current = null;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange, {
      once: true,
    });
    controllerCleanup.current = () =>
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    try {
      waiting.postMessage({ type: "SKIP_WAITING" });
    } catch {
      controllerCleanup.current();
      controllerCleanup.current = null;
      updatePending.current = false;
    }
  };
  return { needsRefresh, update };
}
