DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8001

HEALTH_PATH = "/health"
FACES_PATH = "/faces"

IMAGE_MAX_BYTES = 25 * 1024 * 1024

DETECTOR_MODEL = "face_detection_yunet_2023mar.onnx"
RECOGNIZER_MODEL = "face_recognition_sface_2021dec.onnx"

# Tried in order. The detector misses faces that are very large in the image,
# such as selfies, so a smaller copy is tried when nothing is found.
DETECTION_SIDES = (1600, 640)
DETECTION_MIN_SCORE = 0.8

MESSAGE_TOO_LARGE = "Image is too large"
MESSAGE_NOT_AN_IMAGE = "Image could not be read"
