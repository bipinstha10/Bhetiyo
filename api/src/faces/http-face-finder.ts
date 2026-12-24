import { HTTP_STATUS } from "../http.constants.ts";
import {
  FACE_EMBEDDING_SIZE,
  FACE_SERVICE_TIMEOUT_MS,
  FACES_PATH,
} from "./faces.constants.ts";
import {
  FaceServiceUnavailableError,
  UnreadableImageError,
  type Embedding,
  type FaceFinder,
} from "./faces.interface.ts";

function isEmbedding(value: unknown): value is Embedding {
  return (
    Array.isArray(value) &&
    value.length === FACE_EMBEDDING_SIZE &&
    value.every(Number.isFinite)
  );
}

function readEmbeddings(body: unknown): Embedding[] {
  const { faces } = body as { faces: { embedding: unknown }[] };

  return faces.map(({ embedding }) => {
    if (!isEmbedding(embedding)) {
      throw new Error("Face service returned an unexpected embedding");
    }

    return embedding;
  });
}

export function createHttpFaceFinder(serviceUrl: string): FaceFinder {
  const url = new URL(FACES_PATH, serviceUrl);

  async function post(image: Buffer): Promise<Response> {
    try {
      return await fetch(url, {
        method: "POST",
        body: new Uint8Array(image),
        signal: AbortSignal.timeout(FACE_SERVICE_TIMEOUT_MS),
      });
    } catch (error) {
      throw new FaceServiceUnavailableError("Face service did not answer", {
        cause: error,
      });
    }
  }

  return {
    async findFaces(image) {
      const response = await post(image);

      if (response.status >= HTTP_STATUS.internalServerError) {
        throw new FaceServiceUnavailableError(
          `Face service failed with status ${response.status}`,
        );
      }

      if (response.status === HTTP_STATUS.unsupportedMediaType) {
        throw new UnreadableImageError("Face service could not read the image");
      }

      if (!response.ok) {
        throw new Error(`Face service refused the photo: ${response.status}`);
      }

      return readEmbeddings(await response.json());
    },
  };
}
