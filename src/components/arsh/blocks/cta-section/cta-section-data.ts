/** Public action shape for the call-to-action block. Sample copy lives in the demo fixture. */

export interface CtaAction {
  label: string;
  /** Renders a link. */
  href?: string;
  onClick?: () => void;
  /** With no href or onClick, the button confirms in place with this label. */
  confirmedLabel?: string;
}
