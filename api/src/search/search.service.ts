import {
  FaceServiceUnavailableError,
  UnreadableImageError,
  type Embedding,
  type FaceFinder,
  type FacesRepository,
} from "../faces/faces.interface.ts";
import { MAX_FACE_DISTANCE } from "./search.constants.ts";
import type { SearchResult } from "./search.interface.ts";

export function createSearchService(
  faceFinder: FaceFinder,
  facesRepository: Pick<FacesRepository, "findPhotoIds">,
) {
  async function match(
    eventId: string,
    faces: Embedding[],
  ): Promise<SearchResult> {
    const [face, ...others] = faces;

    if (!face) {
      return { status: "noFace" };
    }

    if (others.length > 0) {
      return { status: "severalFaces" };
    }

    const photoIds = await facesRepository.findPhotoIds(
      eventId,
      face,
      MAX_FACE_DISTANCE,
    );

    return { status: "found", photoIds };
  }

  return {
    // The selfie and its embedding only ever exist in memory. Never store or log them.
    async search(eventId: string, selfie: Buffer): Promise<SearchResult> {
      try {
        return await match(eventId, await faceFinder.findFaces(selfie));
      } catch (error) {
        if (error instanceof UnreadableImageError) {
          return { status: "unreadable" };
        }

        if (error instanceof FaceServiceUnavailableError) {
          return { status: "unavailable" };
        }

        throw error;
      }
    },
  };
}

export type SearchService = ReturnType<typeof createSearchService>;
