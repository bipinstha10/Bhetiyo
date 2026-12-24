from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class Box:
  """Position in the upright image, as fractions from 0 to 1."""

  x: float
  y: float
  width: float
  height: float


@dataclass(frozen=True)
class Face:
  box: Box
  score: float
  embedding: list[float]


class UnreadableImageError(Exception):
  pass


class FaceAnalyzer(Protocol):
  def analyze(self, image: bytes) -> list[Face]: ...
