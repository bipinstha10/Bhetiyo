import json
import socket
import threading
import time
import unittest
import urllib.error
import urllib.request

import uvicorn

from face_service.app import create_app
from face_service.constants import FACES_PATH, HEALTH_PATH, IMAGE_MAX_BYTES
from face_service.interfaces import Box, Face, UnreadableImageError

FACE = Face(box=Box(0.1, 0.2, 0.3, 0.4), score=0.9, embedding=[0.6, 0.8])


class FakeAnalyzer:
  def analyze(self, image: bytes) -> list[Face]:
    if image == b"broken":
      raise UnreadableImageError

    return [FACE]


class AppTest(unittest.TestCase):
  @classmethod
  def setUpClass(cls):
    listener = socket.create_server(("127.0.0.1", 0))
    cls.url = f"http://127.0.0.1:{listener.getsockname()[1]}"
    config = uvicorn.Config(create_app(FakeAnalyzer()), log_level="critical")
    cls.server = uvicorn.Server(config)
    cls.thread = threading.Thread(
      target=cls.server.run, kwargs={"sockets": [listener]}
    )
    cls.thread.start()

    while not cls.server.started:
      time.sleep(0.01)

  @classmethod
  def tearDownClass(cls):
    cls.server.should_exit = True
    cls.thread.join()

  def request(self, path: str, body: bytes | None = None):
    try:
      with urllib.request.urlopen(self.url + path, body, timeout=10) as response:
        return response.status, json.load(response)
    except urllib.error.HTTPError as error:
      return error.code, json.load(error)

  def test_reports_health(self):
    self.assertEqual(self.request(HEALTH_PATH), (200, {"status": "ok"}))

  def test_returns_faces(self):
    status, body = self.request(FACES_PATH, b"photo")

    self.assertEqual(status, 200)
    self.assertEqual(body["faces"][0]["embedding"], FACE.embedding)
    self.assertEqual(body["faces"][0]["box"]["width"], FACE.box.width)

  def test_refuses_an_unreadable_image(self):
    self.assertEqual(self.request(FACES_PATH, b"broken")[0], 415)

  def test_refuses_an_image_that_is_too_large(self):
    status, _ = self.request(FACES_PATH, bytes(IMAGE_MAX_BYTES + 1))

    self.assertEqual(status, 413)


if __name__ == "__main__":
  unittest.main()
