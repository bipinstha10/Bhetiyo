import unittest

import cv2
import numpy as np

from face_service.config import MODELS_DIR
from face_service.constants import RECOGNIZER_MODEL
from face_service.interfaces import UnreadableImageError
from face_service.opencv_analyzer import OpenCvFaceAnalyzer


@unittest.skipUnless(
  (MODELS_DIR / RECOGNIZER_MODEL).exists(), "run scripts/download_models.py"
)
class OpenCvFaceAnalyzerTest(unittest.TestCase):
  @classmethod
  def setUpClass(cls):
    cls.analyzer = OpenCvFaceAnalyzer(MODELS_DIR)

  def test_finds_no_faces_in_a_blank_photo(self):
    _, blank = cv2.imencode(".jpg", np.full((900, 2400, 3), 200, np.uint8))

    self.assertEqual(self.analyzer.analyze(blank.tobytes()), [])

  def test_refuses_files_that_are_not_images(self):
    for data in (b"", b"not a photo"):
      with self.assertRaises(UnreadableImageError):
        self.analyzer.analyze(data)


if __name__ == "__main__":
  unittest.main()
