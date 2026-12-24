import uvicorn

from .app import create_app
from .config import HOST, MODELS_DIR, PORT
from .opencv_analyzer import OpenCvFaceAnalyzer

uvicorn.run(create_app(OpenCvFaceAnalyzer(MODELS_DIR)), host=HOST, port=PORT)
