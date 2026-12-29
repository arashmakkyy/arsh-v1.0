import { useEffect, useRef } from "react";
import { useMotionValue, type MotionValue } from "motion/react";

export interface MicLevel {
  level: MotionValue<number>;
  source: MotionValue<"microphone" | "simulated">;
}

/** Reads microphone level (nothing recorded); simulated voice fallback. */
export function useMicLevel(enabled: boolean): MicLevel {
  const level = useMotionValue(0);
  const source = useMotionValue<"microphone" | "simulated">("simulated");
  const raf = useRef(0);

  useEffect(() => {
    if (!enabled) { level.set(0); return; }
    let stopped = false;
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    const simulate = (t: number) => {
      if (stopped) return;
      const s = t / 1000;
      const v = Math.max(0, Math.sin(s * 2.1) * 0.5 + Math.sin(s * 5.7 + 1.3) * 0.3 + Math.sin(s * 11.3) * 0.2);
      level.set(Math.min(1, v * (0.55 + 0.45 * Math.sin(s * 0.7))));
      raf.current = requestAnimationFrame(simulate);
    };
    const startSim = () => { source.set("simulated"); raf.current = requestAnimationFrame(simulate); };
    if (!navigator.mediaDevices?.getUserMedia) { startSim(); }
    else {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => {
        if (stopped) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s; source.set("microphone");
        ctx = new AudioContext();
        const analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
        ctx.createMediaStreamSource(s).connect(analyser);
        const data = new Uint8Array(analyser.fftSize);
        const tick = () => {
          if (stopped) return;
          analyser.getByteTimeDomainData(data);
          let sum = 0; for (const v of data) sum += ((v - 128) / 128) ** 2;
          level.set(Math.min(1, Math.sqrt(sum / data.length) * 3.2));
          raf.current = requestAnimationFrame(tick);
        };
        tick();
      }).catch(startSim);
    }
    return () => {
      stopped = true; cancelAnimationFrame(raf.current);
      stream?.getTracks().forEach((t) => t.stop());
      void ctx?.close(); level.set(0);
    };
  }, [enabled, level, source]);

  return { level, source };
}
