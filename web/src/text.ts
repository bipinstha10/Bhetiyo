// All wording lives here, so another language can be added later.
export const TEXT = {
  appName: "Bhetiyo",
  tryAgain: "Try again",
  somethingWrong: "Something went wrong. Check your connection and try again.",
  menu: {
    open: "Menu",
    home: "Home",
    howItWorks: "How it works",
    signUp: "Create an account",
    logIn: "Log in",
  },
  footer: {
    tagline: "Every guest finds their own photos.",
    navLabel: "Footer",
    privacy:
      "Guests agree before any face search. Selfies are never saved, and face data is deleted 30 days after the event.",
    copyright: (year: number) => `© ${year} Bhetiyo`,
  },
  landing: {
    start: "Create your first event",
    kinds: "Concerts, conferences, graduations, races, birthdays, weddings and more",
    guestNote:
      "Here as a guest? Open the link or scan the QR code your photographer shared.",
    stepsHeading: "From your camera to their phone",
    steps: [
      {
        title: "Add your photos",
        body: "Create an event and upload your JPEGs. Bhetiyo finds the faces in the background.",
      },
      {
        title: "Share one link",
        body: "Send it in the group chat, or print the QR code and put it up at the venue.",
      },
      {
        title: "Guests take a selfie",
        body: "They see their photos and save the originals. No app to install and no account to make.",
      },
    ],
    endHeading: "Have photos to share?",
  },
  howItWorks: {
    heading: "Follow one event from start to finish",
    intro: "What you do, what your guests do, and what Bhetiyo does in between.",
    seeSteps: "See the steps",
    chapters: [
      {
        id: "before",
        when: "Before",
        title: "Get ready in a few minutes",
        steps: [
          {
            who: "You",
            title: "Create the event",
            body: "Give it a name and a date. That’s all it needs, and you can change both later.",
          },
          {
            who: "You",
            title: "Put up the QR code",
            body: "Every event can have its own private link. Print it as a QR code for the venue, or send it to the group chat.",
          },
        ],
      },
      {
        id: "photos",
        when: "Photos",
        title: "Shoot the way you always do",
        steps: [
          {
            who: "You",
            title: "Add your photos",
            body: "Choose a whole batch of JPEGs at once. Add more whenever you like, even while the event is still going.",
          },
          {
            who: "Bhetiyo",
            title: "Faces are found for you",
            body: "Each photo is prepared in the background. Nobody has to tag or sort anything.",
          },
        ],
      },
      {
        id: "guests",
        when: "Guests",
        title: "Everyone finds their own",
        steps: [
          {
            who: "Your guests",
            title: "Agree, then take a selfie",
            body: "The link opens in the phone’s browser, with no app and no account. The search starts only after the guest agrees, and the selfie is never saved.",
          },
          {
            who: "Your guests",
            title: "Keep the photos they’re in",
            body: "They see their own matches instead of the whole event, and save the originals to their phone.",
          },
        ],
      },
      {
        id: "after",
        when: "After",
        title: "You stay in charge",
        steps: [
          {
            who: "You",
            title: "Change your mind any time",
            body: "Delete a photo, replace the guest link, or remove the whole event with its photos.",
          },
          {
            who: "Bhetiyo",
            title: "Face data cleans itself up",
            body: "Guests can search for 30 days after the event date. Then the face data is deleted automatically.",
          },
        ],
      },
    ],
    preview: {
      eventName: "Riverside Music Day",
    },
  },
  notFound: {
    title: "Page not found",
    body: "Check the link, or ask your photographer to share it again.",
  },
  auth: {
    email: "Email",
    password: "Password",
    passwordRule: (length: number) => `Use at least ${length} characters.`,
    invalidDetails: "Check your email and password, then try again.",
  },
  login: {
    heading: "Welcome back",
    intro: "Log in to add photos and share your events.",
    submit: "Log in",
    sending: "Logging in…",
    other: "New here? Create an account",
  },
  signup: {
    heading: "Create your account",
    intro: "For photographers. Guests only need the link you share.",
    submit: "Create account",
    sending: "Creating your account…",
    other: "Already have an account? Log in",
  },
  events: {
    heading: "Your events",
    loading: "Loading your events…",
    none: "No events yet. Create one, then add its photos.",
    add: "New event",
    name: "Event name",
    nameRule: "Give the event a name",
    date: "Event date",
    dateNote: "Guests can search for up to 30 days after this date. Then face data is deleted.",
    create: "Create event",
    creating: "Creating…",
    cancel: "Cancel",
    loggedInAs: (email: string) => `Logged in as ${email}`,
    logOut: "Log out",
  },
  event: {
    loading: "Opening the event…",
    back: "All events",
    choose: "Add photos",
    chooseHint: "JPEG photos, up to 25 MB each. You can choose several at once.",
    uploading: (position: number, count: number) =>
      `Uploading ${position} of ${count}…`,
    keepOpen: "Keep this page open until the upload finishes.",
    uploadedOne: "1 photo uploaded",
    uploadedMany: (count: number) => `${count} photos uploaded`,
    refused: "These were not added:",
    tooLarge: "This photo is larger than 25 MB",
    none: "No photos yet.",
    countOne: "1 photo",
    countMany: (count: number) => `${count} photos`,
    processing: "Processing…",
    failed: "Could not be processed",
    previewGone: "Refresh the page to see this photo",
    photoAlt: (position: number) => `Photo ${position}`,
    delete: "Delete",
    deleting: "Deleting…",
    deleteLabel: (position: number) => `Delete photo ${position}`,
    edit: "Edit event",
    save: "Save changes",
    saving: "Saving…",
    confirmOldDate:
      "This date is more than 30 days ago. Guests will no longer be able to search, and the face data will be deleted for good. Save it anyway?",
    deleteEvent: "Delete event",
    deletingEvent: "Deleting the event…",
    confirmDeleteEvent: (name: string) =>
      `Delete “${name}” and all its photos? Face data is deleted too, and the guest link stops working. This can’t be undone.`,
    confirmDelete:
      "Delete this photo? Its face data is deleted too, and guests can no longer find it. This can’t be undone.",
  },
  guestLink: {
    heading: "Guest link",
    intro: "Guests open this link and take a selfie to find their photos.",
    warning: "Anyone with the link can search this event, so share it only with guests.",
    create: "Create guest link",
    creating: "Creating the link…",
    qrAlt: "QR code that opens the guest link",
    qrFileName: (eventName: string) => `${eventName} QR code.png`,
    qrFailed: "Could not make the QR code. Refresh the page to try again.",
    showQr: "QR code",
    saveQr: "Save QR code",
    label: "Link for guests",
    share: "Share link",
    copy: "Copy link",
    copied: "Link copied",
    copyFailed: "Could not copy. Press and hold the link to copy it.",
    replace: "Replace link",
    confirmReplace:
      "Replace the guest link? The old link and any printed QR codes will stop working.",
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
