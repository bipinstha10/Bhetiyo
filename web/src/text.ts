// All wording lives here, so another language can be added later.
export const TEXT = {
  appName: "Vetiyo",
  tryAgain: "Try again",
  somethingWrong: "Something went wrong. Check your connection and try again.",
  home: {
    title: "Find yourself in the photos",
    body: "Open the link or scan the code your photographer shared to see your photos from the event.",
  },
  notFound: {
    title: "Page not found",
    body: "Check the link, or ask your photographer to share it again.",
  },
  guest: {
    loading: "Opening the event…",
    linkProblem: "We can’t open this event",
    heading: "Find your photos",
    intro: "Take a selfie and we’ll show you the photos you’re in.",
    consent:
      "I agree to a face search to find my photos. For a child, a parent or guardian must agree.",
    privacy:
      "Your selfie is used for this search only and is never saved. Face data from the event photos is deleted 30 days after the event.",
    takeSelfie: "Take a selfie",
    choosePhoto: "Choose a photo instead",
    searching: "Looking for you…",
    searchingHint: "This usually takes a few seconds.",
    foundOne: "We found 1 photo of you",
    foundMany: (count: number) => `We found ${count} photos of you`,
    linksExpire: "Save the ones you like. These links work for 1 hour.",
    noneTitle: "No photos of you yet",
    noneBody:
      "The photographer may still be adding photos. Try again later, or take another selfie in better light.",
    searchAgain: "Search again",
    openPhoto: (position: number, count: number) =>
      `Open photo ${position} of ${count}`,
    photoAlt: (position: number) => `Photo ${position} of you`,
    photoGone: "Not available. Search again.",
    save: "Save photo",
    close: "Close",
  },
} as const;
