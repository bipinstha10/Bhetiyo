FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Before the rest of the code, so that most changes don't download them again.
COPY scripts/download_models.py ./scripts/
COPY face_service/__init__.py face_service/config.py face_service/constants.py ./face_service/
RUN python scripts/download_models.py

COPY face_service ./face_service

RUN useradd --system --no-create-home app
USER app

CMD ["python", "-m", "face_service"]
