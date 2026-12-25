from dataclasses import asdict

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.concurrency import run_in_threadpool

from .constants import (
  FACES_PATH,
  HEALTH_PATH,
  IMAGE_MAX_BYTES,
  MESSAGE_NOT_AN_IMAGE,
  MESSAGE_TOO_LARGE,
)
from .interfaces import FaceAnalyzer, UnreadableImageError


async def _read_image(request: Request) -> bytes:
  image = bytearray()

  async for chunk in request.stream():
    image.extend(chunk)

    if len(image) > IMAGE_MAX_BYTES:
      raise HTTPException(
        status.HTTP_413_CONTENT_TOO_LARGE, MESSAGE_TOO_LARGE
      )

  return bytes(image)


def create_app(analyzer: FaceAnalyzer) -> FastAPI:
  app = FastAPI(title="Bhetiyo face service")

  @app.get(HEALTH_PATH)
  async def health():
    return {"status": "ok"}

  @app.post(FACES_PATH)
  async def find_faces(request: Request):
    image = await _read_image(request)

    try:
      faces = await run_in_threadpool(analyzer.analyze, image)
    except UnreadableImageError:
      raise HTTPException(
        status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, MESSAGE_NOT_AN_IMAGE
      )

    return {"faces": [asdict(face) for face in faces]}

  return app
