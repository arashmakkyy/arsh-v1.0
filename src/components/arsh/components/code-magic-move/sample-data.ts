import type { CodeMagicMoveStep } from "./types";

export const defaultSteps: CodeMagicMoveStep[] = [
  {
    title: "Start with a label",
    code: `function Save() {
  return (
    <Button>Save</Button>
  )
}`,
  },
  {
    title: "Handle the click",
    code: `function Save({ save }) {
  return (
    <Button onClick={save}>
      Save
    </Button>
  )
}`,
  },
  {
    title: "Prevent a second save",
    code: `function Save({
  save, busy
}) {
  return (
    <Button
      onClick={save}
      disabled={busy}
    >
      Save
    </Button>
  )
}`,
  },
  {
    title: "Show progress",
    code: `function Save({
  save, busy
}) {
  return (
    <Button
      onClick={save}
      disabled={busy}
    >
      {busy
        ? "Saving"
        : "Save"}
    </Button>
  )
}`,
  },
];

/**
 * Lines each default step introduced, shown with the changed-line band.
 * Keyed by step object so custom steps fall back to computed highlights.
 */
export const defaultHighlights = new Map<CodeMagicMoveStep, number[]>([
  [defaultSteps[0]!, []],
  [defaultSteps[1]!, [0, 2]],
  [defaultSteps[2]!, [1, 5, 6]],
  [defaultSteps[3]!, [8, 9, 10]],
]);
