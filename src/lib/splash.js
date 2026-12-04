// Shared "splash finished" signal, so the hero and navbar can start their
// entrances exactly when the splash screen lifts.
let done = false;
let resolveDone;

const splashPromise =
  typeof window === "undefined"
    ? Promise.resolve()
    : new Promise((resolve) => {
        resolveDone = resolve;
        // Safety net: never hold the page back if the splash fails to run
        setTimeout(() => finishSplash(), 7000);
      });

export function whenSplashDone() {
  return splashPromise;
}

export function finishSplash() {
  if (done) return;
  done = true;
  resolveDone?.();
}
