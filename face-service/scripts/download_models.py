"""Downloads the face models and checks that they are the expected files."""

import hashlib
import shutil
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from face_service.config import MODELS_DIR
from face_service.constants import DETECTOR_MODEL, RECOGNIZER_MODEL

SOURCE = (
  "https://media.githubusercontent.com/media/opencv/opencv_zoo/"
  "48b10fa505aeb51fbd127fc60a5c660040e823b7/models"
)
TIMEOUT_SECONDS = 60
MODELS = {
  DETECTOR_MODEL: (
    "face_detection_yunet",
    "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4",
  ),
  RECOGNIZER_MODEL: (
    "face_recognition_sface",
    "0ba9fbfa01b5270c96627c4ef784da859931e02f04419c829e83484087c34e79",
  ),
}


def sha256(path: Path) -> str:
  with path.open("rb") as file:
    return hashlib.file_digest(file, "sha256").hexdigest()


def download(name: str, folder: str, expected: str) -> None:
  target = MODELS_DIR / name

  if target.exists() and sha256(target) == expected:
    print(f"{name}: already here")
    return

  print(f"{name}: downloading")
  partial = target.with_suffix(".part")

  try:
    with (
      urllib.request.urlopen(
        f"{SOURCE}/{folder}/{name}", timeout=TIMEOUT_SECONDS
      ) as response,
      partial.open("wb") as file,
    ):
      shutil.copyfileobj(response, file)

    if sha256(partial) != expected:
      sys.exit(f"{name}: the download is not the expected file")

    partial.replace(target)
  finally:
    partial.unlink(missing_ok=True)

  print(f"{name}: done")


MODELS_DIR.mkdir(parents=True, exist_ok=True)

for model_name, (model_folder, checksum) in MODELS.items():
  download(model_name, model_folder, checksum)
