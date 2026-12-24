export type SearchResult =
  | { status: "found"; photoIds: string[] }
  | { status: "unreadable" }
  | { status: "noFace" }
  | { status: "severalFaces" }
  | { status: "unavailable" };
