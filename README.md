# Bhetiyo

An event photo app. A photographer uploads the photos from an event, and each
guest takes a selfie to see only the photos they are in.

## How it works

1. The photographer creates an event and uploads JPEG photos.
2. A background worker prepares each photo and finds the faces in it.
3. The photographer shares the event's private guest link, or prints it as a
   QR code.
4. A guest opens the link, agrees to a face search and takes a selfie.
5. The guest sees the photos they are in and saves the originals.

## Privacy

- A face search starts only after the guest agrees to it.
- The selfie is used for one search and is never stored.
- Faces are matched only within one event.
- Face data is deleted 30 days after the event date.

## Parts

| Folder         | What it does                              | Built with                       |
| -------------- | ----------------------------------------- | -------------------------------- |
| `api`          | The API, and the worker that reads photos | Node, TypeScript, Fastify, Drizzle |
| `face-service` | Finds faces and turns them into numbers   | Python, FastAPI, OpenCV          |
| `web`          | The pages for photographers and guests    | React, Vite, TypeScript          |

PostgreSQL with pgvector stores the data, and Redis with BullMQ runs the job
queue. Both start with Docker Compose.

## Set up

You need Node 24, Python 3.12 or newer, and Docker with Docker Compose.

1. Create your settings file:

   ```bash
   cp .env.example .env
   ```

   In `.env`, change `POSTGRES_PASSWORD`, and set `PHOTO_LINK_SECRET` to the
   output of `openssl rand -hex 32`. Never commit this file.

2. Start the databases:

   ```bash
   docker compose up -d
   ```

3. Install the API and create the tables:

   ```bash
   cd api
   npm install
   npm run db:migrate
   ```

4. Install the face service and download its models:

   ```bash
   cd face-service
   python3 -m venv .venv
   .venv/bin/pip install -r requirements.txt
   .venv/bin/python scripts/download_models.py
   ```

5. Install the web app:

   ```bash
   cd web
   npm install
   ```

Each step starts from the project's main folder.

## Run

Start the databases with `docker compose up -d`, then run each of these in its
own terminal:

| Part         | Folder         | Command                             |
| ------------ | -------------- | ----------------------------------- |
| API          | `api`          | `npm run dev`                       |
| Worker       | `api`          | `npm run dev:worker`                |
| Face service | `face-service` | `.venv/bin/python -m face_service`  |
| Web app      | `web`          | `npm run dev`                       |

Open <http://localhost:5173>.

To try it on a phone on the same Wi-Fi, use `npm run dev:phone` in `web` and
open the network address it prints.

## Test

| Folder         | Tests                                  | Type check          |
| -------------- | -------------------------------------- | ------------------- |
| `api`          | `npm test`                             | `npm run typecheck` |
| `web`          | `npm test`                             | `npm run typecheck` |
| `face-service` | `.venv/bin/python -m unittest`         |                     |

## Change the database

Edit the model files in `api/src`, then run these in `api`:

```bash
npm run db:generate
npm run db:migrate
```

## Status

The app works on a local machine. Deployment behind nginx with HTTPS is not
finished yet.

## Credits

- Photos: [Pexels](https://www.pexels.com). The number of each photo is in
  `web/src/pages/landing/landing.photos.ts`.
- Fonts: Anek and Mukta. Their licences are in `web/src/fonts`.
- Face models: YuNet and SFace, from the
  [OpenCV Zoo](https://github.com/opencv/opencv_zoo).
