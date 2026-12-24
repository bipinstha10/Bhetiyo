import {
  FACE_EMBEDDING_SIZE,
  FACE_SERVICE_TIMEOUT_MS,
  FACES_PATH,
} from "./faces.constants.ts";
import {
  FaceServiceUnavailableError,
  type Embedding,
  type FaceFinder,
} from "./faces.interface.ts";

const SERVER_ERROR = 500;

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

      if (response.status >= SERVER_ERROR) {
        throw new FaceServiceUnavailableError(
          `Face service failed with status ${response.status}`,
        );
      }

      if (!response.ok) {
        throw new Error(`Face service refused the photo: ${response.status}`);
      }

      return readEmbeddings(await response.json());
    },
  };
}
