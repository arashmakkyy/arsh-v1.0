import { clamp } from "./format";
import { liveAxisDuration } from "./metrics";

export interface ClockHost {
  writeTime: (value: number) => void;
  onTime: (value: number) => void;
  onPlaying: (value: boolean) => void;
  onFinished: (value: boolean) => void;
  onAxis: (value: number) => void;
  onComplete: () => void;
}

export interface ClockConfig {
  duration: number;
  live: boolean;
  startedAt?: number;
  autoPlay: boolean;
  reduced: boolean;
}

const EMIT_INTERVAL = 45;

/** Requestanimationframe clock for one run: replay, live ticking and scrubbing. */
export class PlaybackClock {
  private host: ClockHost;
  private time = 0;
  private playing = false;
  private finished = false;
  private speed: number;
  private live = false;
  private duration: number;
  private liveStart: number | null = null;
  private liveAxis: number;
  private raf: number | null = null;
  private anchor = { wall: 0, time: 0 };
  private lastEmit = 0;
  private completed = false;
  private wasPlaying = false;
  private autoStarted = false;
  private inView = true;

  constructor(host: ClockHost, config: ClockConfig, speed: number) {
    this.host = host;
    this.duration = config.duration;
    this.live = config.live;
    this.liveAxis = config.duration;
    this.speed = speed;
  }
  private cancelRaf() {
    if (this.raf !== null) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
  }
  private commit(value: number, force = false) {
    this.time = value;
    this.host.writeTime(value);
    const wall = performance.now();
    if (force || wall - this.lastEmit >= EMIT_INTERVAL) {
      this.lastEmit = wall;
      this.host.onTime(value);
    }
  }
  private complete() {
    this.finished = true;
    this.host.onFinished(true);
    if (!this.completed) {
      this.completed = true;
      this.host.onComplete();
    }
  }
  private finish() {
    this.cancelRaf();
    this.playing = false;
    this.host.onPlaying(false);
    this.commit(this.duration, true);
    this.complete();
  }
  private replayTick = (wall: number) => {
    this.raf = null;
    if (this.live || !this.playing) return;
    const next = this.anchor.time + ((wall - this.anchor.wall) / 1000) * this.speed;
    if (next >= this.duration) {
      this.finish();
      return;
    }
    this.commit(next);
    this.raf = requestAnimationFrame(this.replayTick);
  };
  private liveTick = (wall: number) => {
    this.raf = null;
    if (!this.live) return;
    const start = this.liveStart ?? Date.now();
    const elapsed = Math.max(0, (Date.now() - start) / 1000);
    this.time = elapsed;
    this.host.writeTime(elapsed);
    if (wall - this.lastEmit >= EMIT_INTERVAL) {
      this.lastEmit = wall;
      this.host.onTime(elapsed);
      const nextAxis = liveAxisDuration(this.duration, elapsed);
      if (Math.abs(nextAxis - this.liveAxis) > 0.001) {
        this.liveAxis = nextAxis;
        this.host.onAxis(nextAxis);
      }
    }
    this.raf = requestAnimationFrame(this.liveTick);
  };
  private startLive() {
    this.cancelRaf();
    if (this.inView) this.raf = requestAnimationFrame(this.liveTick);
  }
  private startReplay() {
    if (this.live) return;
    if (this.time >= this.duration - 0.001) {
      this.completed = false;
      this.time = 0;
      this.host.writeTime(0);
      this.host.onTime(0);
    }
    this.anchor = { wall: performance.now(), time: this.time };
    this.playing = true;
    this.host.onPlaying(true);
    this.finished = false;
    this.host.onFinished(false);
    this.cancelRaf();
    if (this.inView) this.raf = requestAnimationFrame(this.replayTick);
  }
  setInView(value: boolean) {
    if (value === this.inView) return;
    this.inView = value;
    this.cancelRaf();
    if (!value) return;
    if (this.live) return this.startLive();
    if (!this.playing || this.finished) return;
    this.anchor = { wall: performance.now(), time: this.time };
    this.raf = requestAnimationFrame(this.replayTick);
  }
  reset(config: ClockConfig) {
    const wasLive = this.live;
    this.live = config.live;
    this.duration = config.duration;
    this.cancelRaf();
    this.completed = false;
    this.wasPlaying = false;
    this.autoStarted = false;
    this.liveAxis = config.duration;
    this.host.onAxis(config.duration);
    if (config.live) {
      const start = config.startedAt ?? (wasLive && this.liveStart !== null ? this.liveStart : Date.now());
      this.liveStart = start;
      this.playing = false;
      this.host.onPlaying(false);
      this.finished = false;
      this.host.onFinished(false);
      const elapsed = wasLive ? Math.max(0, (Date.now() - start) / 1000) : 0;
      this.time = elapsed;
      this.host.writeTime(elapsed);
      this.host.onTime(elapsed);
      this.startLive();
      return;
    }
    this.liveStart = null;
    this.playing = false;
    this.host.onPlaying(false);
    if (wasLive) {
      this.commit(config.duration, true);
      this.complete();
      return;
    }
    const settled = !config.autoPlay || config.reduced;
    this.time = settled ? config.duration : 0;
    this.host.writeTime(this.time);
    this.host.onTime(this.time);
    this.finished = settled;
    this.host.onFinished(settled);
  }
  maybeAutoStart(inView: boolean, autoPlay: boolean, reduced: boolean) {
    if (this.live || !autoPlay || reduced || !inView || this.autoStarted) return;
    this.autoStarted = true;
    if (this.time <= 0.0001 && !this.finished) this.startReplay();
  }
  play() {
    if (this.live || this.playing) return;
    this.startReplay();
  }

  pause() {
    if (this.live) return;
    this.cancelRaf();
    this.playing = false;
    this.host.onPlaying(false);
    this.commit(this.time, true);
  }

  toggle() {
    if (this.live) return;
    if (this.playing) this.pause();
    else this.play();
  }

  restart() {
    if (this.live) return;
    this.cancelRaf();
    this.completed = false;
    this.time = 0;
    this.host.writeTime(0);
    this.host.onTime(0);
    this.startReplay();
  }

  seek(value: number) {
    if (this.live) return;
    const next = clamp(value, 0, this.duration);
    this.cancelRaf();
    this.playing = false;
    this.host.onPlaying(false);
    this.time = next;
    this.host.writeTime(next);
    this.host.onTime(next);
    const atEnd = next >= this.duration - 0.0005;
    this.finished = atEnd;
    this.host.onFinished(atEnd);
    if (!atEnd) this.completed = false;
  }

  beginScrub() {
    if (this.live) return;
    this.wasPlaying = this.playing;
    if (this.playing) this.pause();
  }

  endScrub() {
    const shouldResume = this.wasPlaying;
    this.wasPlaying = false;
    if (shouldResume && !this.live && this.time < this.duration - 0.001) this.startReplay();
  }

  setSpeed(value: number) {
    if (!Number.isFinite(value) || value <= 0) return;
    this.speed = value;
    if (this.playing) this.anchor = { wall: performance.now(), time: this.time };
  }

  destroy() {
    this.cancelRaf();
  }
}
