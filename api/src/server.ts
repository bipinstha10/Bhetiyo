import { buildApp } from "./app.ts";
import { API_PORT } from "./config.ts";
import { db } from "./db.ts";
import { createHealthRepository } from "./health/health.repository.ts";
import { createHealthService } from "./health/health.service.ts";

const healthService = createHealthService(createHealthRepository(db));
const app = buildApp({ healthService });

try {
  await app.listen({
    port: API_PORT,
    host: "127.0.0.1",
  });

  console.log(`Server running at http://127.0.0.1:${API_PORT}`);
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
