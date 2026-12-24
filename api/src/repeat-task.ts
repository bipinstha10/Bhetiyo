interface RepeatingTask {
  name: string;
  intervalMs: number;
  run: () => Promise<void>;
}

export async function startRepeatingTask({
  name,
  intervalMs,
  run,
}: RepeatingTask): Promise<() => void> {
  // One failed run must not stop the later ones.
  async function runSafely() {
    try {
      await run();
    } catch (error) {
      const cause =
        error instanceof Error && error.cause instanceof Error
          ? error.cause
          : error;
      console.error(`${name} failed, will try again:`, cause);
    }
  }

  await runSafely();
  const timer = setInterval(runSafely, intervalMs);

  return () => clearInterval(timer);
}
