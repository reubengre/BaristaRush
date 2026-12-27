export async function registerOffline() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.register("./sw.js");
    const notice = () => {
      document.querySelector<HTMLElement>("#update-ready")!.hidden = false;
    };
    if (registration.waiting) notice();
    const watch = () => {
      const installing = registration.installing;
      installing?.addEventListener("statechange", () => {
        if (
          installing.state === "installed" &&
          navigator.serviceWorker.controller
        )
          notice();
      });
    };
    watch();
    registration.addEventListener("updatefound", watch);
  } catch {
    /* The game is still playable online in restricted browsing modes. */
  }
}
