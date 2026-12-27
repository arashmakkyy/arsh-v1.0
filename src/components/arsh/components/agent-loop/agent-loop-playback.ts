import type { AgentLoopStatus } from "./agent-loop-types";
import type { PlaybackHost } from "./agent-loop-playback-types";
import { renderAgentLoopFrame } from "./agent-loop-render";
import {
  buildSnapshotAt,
  evaluateRunAt,
  INITIAL_SNAPSHOT,
  pushLive,
  type RunSnapshot,
} from "./engine";
import { announceBeat, DEFAULT_LABELS } from "./labels";
import { EPSILON, nextSettle } from "./timeline";

export type { PlaybackConfig, PlaybackHost } from "./agent-loop-playback-types";

type RunMode = "idle" | "play" | "step";

export class AgentLoopPlayback {
  autoStarted = false;
  private time = 0;
  private snapshot: RunSnapshot = INITIAL_SNAPSHOT;
  private phase: AgentLoopStatus = "ready";
  private mode: RunMode = "idle";
  private target: number | null = null;
  private running = false;
  private raf: number | null = null;
  private lastTs: number | null = null;
  private loopTimer: number | null = null;
  private readonly host: PlaybackHost;
  constructor(host: PlaybackHost) {
    this.host = host;
  }
  private renderAt(time: number, moving: boolean): void {
    const config = this.host.getConfig();
    renderAgentLoopFrame({
      root: this.host.getRoot(),
      time,
      moving,
      timeline: config.timeline,
      geometry: config.geometry,
      iterations: config.iterations,
      reduced: config.reduced,
      speed: config.speed,
    });
  }
  private commitSnapshot(next: RunSnapshot): void {
    this.snapshot = next;
    this.host.onSnapshot(next);
  }
  private commitPhase(next: AgentLoopStatus): void {
    this.phase = next;
    this.host.onPhase(next);
  }
  private pushLiveText(text: string): void {
    if (text) this.commitSnapshot(pushLive(this.snapshot, text));
  }
  private stopRaf(): void {
    if (this.raf !== null) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.lastTs = null;
  }
  private clearLoopTimer(): void {
    if (this.loopTimer !== null) window.clearTimeout(this.loopTimer);
    this.loopTimer = null;
  }
  private processTime(rawTime: number, mode: RunMode, target: number | null): boolean {
    const config = this.host.getConfig();
    const activeTimeline = config.timeline;
    const previous = this.snapshot;
    const previousPhase = this.phase;
    const evaluation = evaluateRunAt(
      activeTimeline,
      previous,
      rawTime,
      mode !== "idle",
      config.geometry.singleLane,
    );
    this.time =
      mode === "step" && target !== null ? Math.min(evaluation.time, target) : evaluation.time;
    if (evaluation.snapshot !== previous) this.commitSnapshot(evaluation.snapshot);
    if (evaluation.phase !== previousPhase) this.commitPhase(evaluation.phase);
    for (const event of evaluation.stationEvents) {
      config.onStationChange?.(event.station, event.iteration);
    }
    if (evaluation.finished) {
      const wasStep = mode === "step";
      this.mode = "idle";
      this.running = false;
      this.target = null;
      this.stopRaf();
      if (previousPhase !== "done" && previousPhase !== "stopped") {
        this.pushLiveText(config.summary);
        if (activeTimeline.finalPass) config.onDone?.();
      }
      if (wasStep && target !== null && target >= activeTimeline.doneAt - EPSILON) {
        this.host.onRestartFocus?.();
      }
      return true;
    }
    if (mode === "step" && target !== null && evaluation.time >= target - EPSILON) {
      this.mode = "idle";
      this.running = false;
      this.target = null;
      this.stopRaf();
      this.commitSnapshot({ ...this.snapshot, phase: "paused" });
      this.commitPhase("paused");
      const beats = activeTimeline.beats;
      const arrived = this.snapshot.arrivedIndex;
      const beat = beats[beats[arrived]?.kind === "end" ? arrived - 1 : arrived];
      this.pushLiveText(announceBeat(beat, config.iterations, config.summary));
      return true;
    }
    return false;
  }
  private tick = (timestamp: number): void => {
    this.raf = null;
    if (!this.running || this.mode === "idle") return;
    const config = this.host.getConfig();
    if (config.speed <= 0) return;
    const last = this.lastTs;
    this.lastTs = timestamp;
    if (last !== null) {
      const dt = Math.min(0.1, Math.max(0, (timestamp - last) / 1000));
      const stopped = this.processTime(this.time + dt * config.speed, this.mode, this.target);
      this.renderAt(this.time, !stopped && this.running);
      if (stopped) return;
    }
    if (this.running) this.raf = requestAnimationFrame(this.tick);
  };
  begin(mode: "play" | "step", target: number | null = null): void {
    const config = this.host.getConfig();
    if (config.timeline.beats.length === 0 || config.speed <= 0) return;
    this.autoStarted = true;
    this.clearLoopTimer();
    this.mode = mode;
    this.target = target;
    this.running = true;
    if (this.phase !== "running") this.commitPhase("running");
    if (this.snapshot.phase !== "running") this.commitSnapshot({ ...this.snapshot, phase: "running" });
    this.lastTs = null;
    this.renderAt(this.time, true);
    if (this.raf === null) this.raf = requestAnimationFrame(this.tick);
  }
  resetRun(markStarted: boolean): void {
    if (markStarted) this.autoStarted = true;
    this.clearLoopTimer();
    this.stopRaf();
    this.mode = "idle";
    this.target = null;
    this.running = false;
    this.time = 0;
    this.commitSnapshot({ ...INITIAL_SNAPSHOT, live: { seq: this.snapshot.live.seq, text: "" } });
    this.commitPhase("ready");
    this.renderAt(0, false);
  }
  openFinal(): void {
    const config = this.host.getConfig();
    this.clearLoopTimer();
    this.stopRaf();
    this.mode = "idle";
    this.target = null;
    this.running = false;
    this.time = config.timeline.doneAt;
    const finalSnapshot = buildSnapshotAt(
      config.timeline,
      config.timeline.doneAt,
      config.geometry.singleLane,
    );
    this.commitSnapshot({ ...finalSnapshot, live: { seq: this.snapshot.live.seq, text: "" } });
    this.commitPhase(finalSnapshot.phase);
    this.renderAt(config.timeline.doneAt, false);
  }
  togglePlay(): void {
    const config = this.host.getConfig();
    if (config.timeline.beats.length === 0) return;
    if (this.phase === "running") {
      this.stopRaf();
      this.mode = "idle";
      this.target = null;
      this.running = false;
      this.commitSnapshot({ ...this.snapshot, phase: "paused" });
      this.commitPhase("paused");
      const beat = config.timeline.beats[this.snapshot.arrivedIndex];
      const text = announceBeat(beat, config.iterations, config.summary);
      this.pushLiveText(
        text ? `${DEFAULT_LABELS.pausedAnnouncement}. ${text}` : DEFAULT_LABELS.pausedAnnouncement,
      );
      this.renderAt(this.time, false);
      return;
    }
    if (config.speed <= 0) return;
    if (this.phase === "done" || this.phase === "stopped") this.resetRun(false);
    this.begin("play");
  }
  step(): void {
    const config = this.host.getConfig();
    if (config.timeline.beats.length === 0 || config.speed <= 0) return;
    if (this.phase === "done" || this.phase === "stopped") return;
    const target = nextSettle(config.timeline, this.time);
    if (target === null) return;
    this.begin("step", target);
  }
  restart(): void {
    this.resetRun(true);
  }
  render(): void {
    this.renderAt(this.time, this.running);
  }
  syncSpeed(speed: number): void {
    if (speed <= 0) {
      this.stopRaf();
      this.renderAt(this.time, false);
      return;
    }
    if (this.running && this.mode !== "idle" && this.raf === null) {
      this.lastTs = null;
      this.raf = requestAnimationFrame(this.tick);
    }
  }
  cancelAutoplayStart(): void {
    if (this.time > EPSILON || !this.autoStarted) return;
    this.stopRaf();
    this.mode = "idle";
    this.running = false;
    this.target = null;
    this.autoStarted = false;
    if (this.phase === "running") {
      this.commitSnapshot({ ...this.snapshot, phase: "ready" });
      this.commitPhase("ready");
    }
  }
  scheduleLoop(delaySeconds: number): void {
    this.clearLoopTimer();
    this.loopTimer = window.setTimeout(() => {
      this.loopTimer = null;
      this.resetRun(false);
      this.begin("play");
    }, delaySeconds * 1000);
  }
  clearLoop(): void {
    this.clearLoopTimer();
  }
  dispose(): void {
    this.stopRaf();
    this.clearLoopTimer();
  }
}
