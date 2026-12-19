// Every page lives at an address after "#/", so the back and forward buttons work without reloading:
// #/monsters, #/monster/jackal, #/items/potion, #/guide/survival/eating

function pathFromHash(): string {
  return location.hash.replace(/^#\/?/, "").replace(/\/+$/, "");
}

class Router {
  path: string = $state(pathFromHash());
  /** The address changed by following a link. The back and forward buttons leave it false. */
  followedLink = false;

  constructor() {
    if (!location.hash || location.hash === "#") history.replaceState(null, "", "#/");
    window.addEventListener("hashchange", () => {
      this.path = pathFromHash();
    });
  }

  go(path: string): void {
    const hash = `#/${path}`;
    // no hashchange follows for the address already shown, so nothing would clear followedLink
    if (location.hash === hash) return;
    this.followedLink = true;
    location.hash = hash;
  }
}

export const router = new Router();
