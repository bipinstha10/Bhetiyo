import os
from pathlib import Path

from .constants import DEFAULT_HOST, DEFAULT_PORT

SERVICE_ROOT = Path(__file__).resolve().parent.parent

HOST = os.environ.get("FACE_SERVICE_HOST", DEFAULT_HOST)
PORT = int(os.environ.get("FACE_SERVICE_PORT", DEFAULT_PORT))
MODELS_DIR = Path(os.environ.get("FACE_MODELS_DIR", SERVICE_ROOT / "models"))
