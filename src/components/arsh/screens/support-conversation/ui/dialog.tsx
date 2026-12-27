"use client";

import type { ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../cn";
import { motionTokens, pickTransition } from "../motion";
import { useSupport } from "../provider";

export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;
export const DialogClose = DialogPrimitive.Close;

export interface ModalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Classes for the dialog panel wrapper (width, surface, radius, shadow). */
  contentClassName?: string;
  overlayClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
}

/** Centered modal dialog portalled into the screen root with a blurred scrim. */
export function ModalDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  contentClassName,
  overlayClassName,
  titleClassName = "sr-only",
  descriptionClassName = "sr-only",
}: ModalDialogProps) {
  const { portalRef } = useSupport();
  const reduced = useReducedMotion();

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal forceMount container={portalRef.current ?? undefined}>
        <AnimatePresence>
          {open ? (
            <DialogPrimitive.Overlay key="dialog-overlay" asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: motionTokens.duration.fast, ease: motionTokens.ease.standard } }}
                transition={pickTransition(reduced, { duration: motionTokens.duration.standard, ease: motionTokens.ease.enter }, motionTokens.reduced.fade)}
                className={cn(
                  "pointer-events-auto absolute inset-0 z-50 grid place-items-center overflow-y-auto bg-[oklch(10%_0_0/0.46)] p-4 backdrop-blur-[7px] sm:p-6",
                  overlayClassName,
                )}
              >
                <DialogPrimitive.Content asChild forceMount>
                  <motion.div
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={
                      reduced
                        ? { opacity: 0, transition: motionTokens.reduced.fade }
                        : {
                            opacity: 0,
                            scale: 0.98,
                            y: 4,
                            transition: { duration: motionTokens.duration.fast, ease: motionTokens.ease.standard },
                          }
                    }
                    transition={pickTransition(reduced, motionTokens.spring.gentle, motionTokens.reduced.fade)}
                    className={cn("relative my-auto w-full min-w-0 outline-none", contentClassName)}
                  >
                    <DialogTitle className={titleClassName}>{title}</DialogTitle>
                    <DialogDescription className={descriptionClassName}>{description ?? title}</DialogDescription>
                    {children}
                  </motion.div>
                </DialogPrimitive.Content>
              </motion.div>
            </DialogPrimitive.Overlay>
          ) : null}
        </AnimatePresence>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
