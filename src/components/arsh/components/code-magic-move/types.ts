import type { CSSProperties } from "react";

export interface CodeMagicMoveStep {
  code: string;
  title: string;
  description?: string;
  filename?: string;
}

export interface CodeMagicMoveProps {
  steps?: CodeMagicMoveStep[];
  language?: string;
  filename?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  autoPlay?: boolean;
  interval?: number;
  speed?: number;
  paused?: boolean;
  accent?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export type TokenKind =
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "tag"
  | "property"
  | "function"
  | "punctuation"
  | "plain";

export interface CodeToken {
  text: string;
  line: number;
  col: number;
  kind: TokenKind;
}

export interface MoveItem {
  text: string;
  kind: TokenKind;
  from: { line: number; col: number } | null;
  to: { line: number; col: number } | null;
  /** Character offset among added tokens, for the typing reveal. */
  typeAt: number;
}
