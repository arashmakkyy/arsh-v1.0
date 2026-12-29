import { GhostTextField } from "./field";
import { PrCard } from "./card";
import type { GhostTextProps } from "./types";

/** With no props, plays the simulated pull request card. */
export function GhostText(props: GhostTextProps) {
  const simulated =
    !props.suggest && props.value === undefined && !props.defaultValue && !props.label && !props.footer;
  if (simulated) return <PrCard className={props.className} />;
  return <GhostTextField {...props} />;
}
