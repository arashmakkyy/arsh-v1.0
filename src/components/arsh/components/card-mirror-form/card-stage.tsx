import { useRef, useState } from "react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { CardBack, CardFront } from "./card-face";
import type { FaceData } from "./card-parts";

interface StageProps {
  face: FaceData;
  flipped: boolean;
  onFlipChange: (flipped: boolean) => void;
  tilt: boolean;
  reduced: boolean;
}

/** 3D stage: spring flip, hover tilt with moving sheen, horizontal drag to spin. */
export function CardStage({ face, flipped, onFlipChange, tilt, reduced }: StageProps) {
  const [tiltXY, setTiltXY] = useState({ x: 0, y: 0 });
  const [dragAngle, setDragAngle] = useState<number | null>(null);
  const dragRef = useRef<{ startX: number; angle: number; moved: boolean } | null>(null);
  const baseAngle = flipped ? 180 : 0;
  const angle = dragAngle ?? baseAngle + tiltXY.y;

  return (
    <div className="w-full max-w-[440px] min-[720px]:min-w-0 min-[720px]:flex-1">
      <div className="relative pb-[26px] pt-2 [perspective:1200px]">
        <div
          aria-hidden="true"
          className="absolute start-[6.9%] top-[22%] aspect-[313/179] w-[86.2%] rounded-[50%] blur-xl"
          style={{ background: "color-mix(in oklab, var(--neutral-11) 30%, transparent)" }}
        />
        <motion.div
          aria-hidden="true"
          className="relative aspect-[363/229] w-full cursor-grab touch-pan-y select-none [container-type:inline-size] [transform-style:preserve-3d] active:cursor-grabbing"
          animate={{
            rotateY: angle,
            rotateX: dragAngle === null ? tiltXY.x : 0,
            scale: dragAngle === null ? 1 : 1.02,
          }}
          transition={
            dragAngle !== null
              ? { duration: 0 }
              : pickTransition(reduced, { type: "spring", stiffness: 210, damping: 24, mass: 1.05 }, motionTokens.reduced.instant)
          }
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;
            e.currentTarget.style.setProperty("--mx", `${px * 100}%`);
            e.currentTarget.style.setProperty("--my", `${py * 100}%`);
            if (dragRef.current) {
              const dx = e.clientX - dragRef.current.startX;
              if (Math.abs(dx) > 4) dragRef.current.moved = true;
              setDragAngle(dragRef.current.angle + dx * 0.45);
            } else if (tilt && !reduced && e.pointerType === "mouse") {
              setTiltXY({ x: (0.5 - py) * 7, y: (px - 0.5) * 10 });
            }
          }}
          onPointerDown={(e) => {
            dragRef.current = { startX: e.clientX, angle: baseAngle, moved: false };
          }}
          onPointerUp={() => {
            if (dragRef.current?.moved && dragAngle !== null) {
              const normalized = ((dragAngle % 360) + 360) % 360;
              onFlipChange(normalized > 90 && normalized < 270);
            }
            dragRef.current = null;
            setDragAngle(null);
          }}
          onPointerLeave={() => {
            setTiltXY({ x: 0, y: 0 });
            if (dragRef.current) {
              dragRef.current = null;
              setDragAngle(null);
            }
          }}
        >
          <CardFront {...face} />
          <CardBack {...face} />
        </motion.div>
      </div>
    </div>
  );
}
