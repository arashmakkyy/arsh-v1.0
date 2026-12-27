/**
 * A cancellable, pausable clock for playback. Pausing holds pending sleeps until resumed,
 * so playback stops while the card is off screen and stops for good when cancelled.
 */
export class PausableClock {
  private cancelled = false;
  private paused = false;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private waiters: Array<() => void> = [];

  get isCancelled(): boolean {
    return this.cancelled;
  }

  cancel(): void {
    this.cancelled = true;
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    this.release();
  }

  pause(): void {
    if (!this.cancelled) this.paused = true;
  }

  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    this.release();
  }

  private release(): void {
    const waiting = this.waiters;
    this.waiters = [];
    for (const resolve of waiting) resolve();
  }

  private waitForResume(): Promise<void> {
    if (!this.paused || this.cancelled) return Promise.resolve();
    return new Promise((resolve) => this.waiters.push(resolve));
  }

  async sleep(ms: number): Promise<void> {
    if (this.cancelled) return;
    await this.waitForResume();
    if (this.cancelled) return;
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        this.timers.delete(timer);
        if (this.cancelled) {
          resolve();
          return;
        }
        void this.waitForResume().then(resolve);
      }, Math.max(0, ms));
      this.timers.add(timer);
    });
  }
}
