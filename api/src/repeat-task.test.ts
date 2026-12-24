import assert from "node:assert/strict";
import { it } from "node:test";
import { startRepeatingTask } from "./repeat-task.ts";

const INTERVAL_MS = 1000;

it("runs at once, then repeats even after a failure, until stopped", async (t) => {
  t.mock.timers.enable({ apis: ["setInterval"] });
  const log = t.mock.method(console, "error", () => {});
  let runs = 0;

  const stop = await startRepeatingTask({
    name: "Test task",
    intervalMs: INTERVAL_MS,
    run: async () => {
      runs += 1;

      if (runs === 1) {
        throw new Error("database unavailable");
      }
    },
  });
  assert.equal(runs, 1);
  assert.equal(log.mock.callCount(), 1);

  t.mock.timers.tick(INTERVAL_MS);
  t.mock.timers.tick(INTERVAL_MS);
  assert.equal(runs, 3);

  stop();
  t.mock.timers.tick(INTERVAL_MS);
  assert.equal(runs, 3);
});
