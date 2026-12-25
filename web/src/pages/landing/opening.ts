import { HOME_ROUTE } from "../../routes.constants.ts";
import { OPENING_SEEN_KEY } from "./landing.constants.ts";

// Read as the site loads, so it stays true after moving to another page.
const loadedOnLandingPage = window.location.pathname === HOME_ROUTE;
let playedSinceLoad = false;

// Browsers that block storage throw an error when it is used.
function seenInThisTab(): boolean {
  try {
    return sessionStorage.getItem(OPENING_SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

// Plays on the first visit and on a refresh, but not on the way back from
// another page.
export function shouldPlayOpening(): boolean {
  return !playedSinceLoad && (loadedOnLandingPage || !seenInThisTab());
}

export function markOpeningPlayed() {
  playedSinceLoad = true;

  try {
    sessionStorage.setItem(OPENING_SEEN_KEY, "true");
  } catch {
    // It is still remembered until the next refresh.
  }
}
