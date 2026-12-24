"""Compares every pair of faces in test-photos.

Name files after the person, then a number: asha-1.jpg, asha2.jpg, ravi1.jpg.
"""

import re
import sys
from itertools import combinations
from pathlib import Path

import numpy as np

SERVICE_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SERVICE_ROOT))

from face_service.config import MODELS_DIR
from face_service.interfaces import UnreadableImageError
from face_service.opencv_analyzer import OpenCvFaceAnalyzer

EXTENSIONS = {".jpg", ".jpeg", ".png"}
PHOTO_NUMBER = re.compile(r"[-_ ]*\d+$")

folder = Path(sys.argv[1]) if len(sys.argv) > 1 else SERVICE_ROOT / "test-photos"
analyzer = OpenCvFaceAnalyzer(MODELS_DIR)
people = []

for path in sorted(folder.iterdir()):
  if path.suffix.lower() not in EXTENSIONS:
    continue

  try:
    faces = analyzer.analyze(path.read_bytes())
  except UnreadableImageError:
    print(f"{path.name}: could not be read, skipped")
    continue

  print(f"{path.name}: {len(faces)} face(s)")

  if len(faces) == 1:
    person = PHOTO_NUMBER.sub("", path.stem).lower()
    people.append((path.name, person, np.array(faces[0].embedding)))
  else:
    print("  skipped: needs exactly one face")

print("\ndistance  (0 = identical, higher = more different)")
distances = {True: [], False: []}

for (name_a, person_a, a), (name_b, person_b, b) in combinations(people, 2):
  same = person_a == person_b
  distance = 1 - float(a @ b)
  distances[same].append(distance)
  print(f"{distance:.3f}  {'same     ' if same else 'different'}  {name_a}  {name_b}")

if distances[True] and distances[False]:
  furthest_same, closest_different = max(distances[True]), min(distances[False])
  verdict = "PASS" if furthest_same < closest_different else "OVERLAP"
  print(f"\n{verdict}: furthest same {furthest_same:.3f}, closest different {closest_different:.3f}")
else:
  print("\nAdd at least two photos of one person and one of someone else.")
