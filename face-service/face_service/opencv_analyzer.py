from pathlib import Path
from threading import Lock

import cv2
import numpy as np

from .constants import (
  DETECTION_MIN_SCORE,
  DETECTION_SIDES,
  DETECTOR_MODEL,
  RECOGNIZER_MODEL,
)
from .interfaces import Box, Face, UnreadableImageError

SCORE_COLUMN = 14


def _decode(image: bytes) -> np.ndarray:
  if not image:
    raise UnreadableImageError

  # OpenCV also turns the photo upright using its orientation tag.
  try:
    pixels = cv2.imdecode(np.frombuffer(image, np.uint8), cv2.IMREAD_COLOR)
  except cv2.error as error:
    raise UnreadableImageError from error

  if pixels is None:
    raise UnreadableImageError

  return pixels


def _shrink(pixels: np.ndarray, longest_side: int) -> np.ndarray:
  height, width = pixels.shape[:2]
  scale = longest_side / max(height, width)

  if scale >= 1:
    return pixels

  size = (max(1, round(width * scale)), max(1, round(height * scale)))

  return cv2.resize(pixels, size, interpolation=cv2.INTER_AREA)


def _to_box(row: np.ndarray, pixels: np.ndarray) -> Box:
  height, width = pixels.shape[:2]
  left, top = max(0.0, float(row[0])), max(0.0, float(row[1]))
  right = min(float(width), float(row[0] + row[2]))
  bottom = min(float(height), float(row[1] + row[3]))

  return Box(
    x=left / width,
    y=top / height,
    width=(right - left) / width,
    height=(bottom - top) / height,
  )


class OpenCvFaceAnalyzer:
  def __init__(self, models_dir: Path):
    self._detector = cv2.FaceDetectorYN.create(
      str(models_dir / DETECTOR_MODEL), "", (0, 0), DETECTION_MIN_SCORE
    )
    self._recognizer = cv2.FaceRecognizerSF.create(
      str(models_dir / RECOGNIZER_MODEL), ""
    )
    # The detector remembers the image size, so only one photo at a time.
    self._lock = Lock()

  def analyze(self, image: bytes) -> list[Face]:
    original = _decode(image)

    with self._lock:
      for side in DETECTION_SIDES:
        pixels = _shrink(original, side)
        rows = self._detect(pixels)

        if len(rows) > 0:
          return [self._to_face(row, pixels) for row in rows]

    return []

  def _detect(self, pixels: np.ndarray) -> np.ndarray:
    height, width = pixels.shape[:2]
    self._detector.setInputSize((width, height))
    _, rows = self._detector.detect(pixels)

    return rows if rows is not None else np.empty((0, SCORE_COLUMN + 1))

  def _to_face(self, row: np.ndarray, pixels: np.ndarray) -> Face:
    aligned = self._recognizer.alignCrop(pixels, row)
    embedding = self._recognizer.feature(aligned).flatten()
    # Equal lengths let faces be compared by angle alone.
    embedding = embedding / np.linalg.norm(embedding)

    return Face(
      box=_to_box(row, pixels),
      score=float(row[SCORE_COLUMN]),
      embedding=embedding.tolist(),
    )
